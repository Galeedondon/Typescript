# Three-Layer Architecture - Quick Reference Guide

## Architecture Overview

```
┌─────────────────────────────────┐
│  Job Queue / API Routes         │ ← External Code
└────────────┬────────────────────┘
             │ calls only
             ▼
┌─────────────────────────────────┐
│ CONTROLLER LAYER                │ ← Entry point for all external requests
│ (src/controllers/)              │
│ - Orchestrates business flows   │
│ - Handles external systems      │
│ - Calls Service only            │
└────────────┬────────────────────┘
             │ calls only
             ▼
┌─────────────────────────────────┐
│ SERVICE LAYER                   │ ← Business logic & validation
│ (src/services/)                 │
│ - Implements business rules     │
│ - Validates data                │
│ - Calls Repository only         │
└────────────┬────────────────────┘
             │ calls only
             ▼
┌─────────────────────────────────┐
│ REPOSITORY LAYER                │ ← Database access only
│ (src/repositories/)             │
│ - CRUD operations via Prisma    │
│ - No business logic             │
│ - No external systems           │
└────────────┬────────────────────┘
             │ uses
             ▼
        Prisma ORM
             │
             ▼
      PostgreSQL Database
```

## Quick Rules

### ✅ CORRECT IMPORT PATTERNS

**In Repository Layer:**
```typescript
import { PrismaClient } from '@prisma/client'
import type { CatImageDTO } from '../types'
import { someUtility } from '../utils'
```

**In Service Layer:**
```typescript
import { CatImageRepository } from '../repositories'
import type { CatImageDTO } from '../types'
import { someUtility } from '../utils'
```

**In Controller Layer:**
```typescript
import { CatImageService } from '../services'
import { MQTTClient } from '../routes/mqtt'  // External systems OK
import type { CatImageDTO } from '../types'
import { someUtility } from '../utils'
```

### ❌ WRONG IMPORT PATTERNS

```typescript
// ❌ Repository importing Service/Controller
import { CatImageService } from '../services'

// ❌ Service importing Controller  
import { CatImageController } from '../controllers'

// ❌ Controller importing Repository directly
import { CatImageRepository } from '../repositories'
// Must go through Service!

// ❌ Any layer importing MQTT/Redis
import { MQTTClient } from '../routes/mqtt'  // Only Controller can do this
```

## How to Add a New Feature

### Example: Add a "Get all cats" operation

**Step 1: Add to Repository** (`src/repositories/CatImageRepository.ts`)
```typescript
async getAllCats(): Promise<CatImageDTO[]> {
  return await this.prisma.catImage.findMany();
}
```

**Step 2: Add to Service** (`src/services/CatImageService.ts`)
```typescript
async getAllCats(): Promise<CatImageDTO[]> {
  return await this.repository.getAllCats();
}
```

**Step 3: Add to Controller** (`src/controllers/CatImageController.ts`)
```typescript
async getAllCats(): Promise<CatImageDTO[]> {
  return await this.service.getAllCats();
}
```

**Step 4: Use in Job Queue** (`src/jobs/catImageQueue.ts`)
```typescript
if (job.name === 'getAllCats') {
  const cats = await catImageController.getAllCats();
  console.log('Retrieved:', cats);
}
```

## Dependency Flow Examples

### Simple: Get all cats
```
Job Queue
  └─> Controller.getAllCats()
      └─> Service.getAllCats()
          └─> Repository.getAllCats()
              └─> Prisma.catImage.findMany()
                  └─> Database
```

### Complex: Test MQTT
```
Job Queue
  └─> Controller.testMQTT()
      ├─> MQTTClient.connect()          ← External system
      ├─> Service.getCatImageByCategory()
      │   └─> Repository.getCatImageByCategory()
      ├─> MQTTClient.publish()          ← External system
      ├─> Wait for messages
      └─> Service.insertSubCatImages()
          └─> Repository.createSubCatImage()
```

## How Each File is Initialized

```typescript
// src/index.ts (Entry Point)

// Step 1: Create Repository (no dependencies)
const repository = new CatImageRepository();

// Step 2: Create Service (depends on Repository)
const service = new CatImageService(repository);

// Step 3: Create Controller (depends on Service)
const controller = new CatImageController(service);

// Step 4: Export ONLY Controller
export { controller };

// Job Queue imports Controller
import { catImageController } from './index'
await catImageController.testMQTT();
```

## Testing the Architecture

### 1. TypeScript Compilation (No Errors)
```bash
npx tsc --noEmit
```

### 2. Verify Architecture Rules
```bash
npx tsx src/verify-architecture.ts
```

Output should be:
```
✅ Architecture verification PASSED
   All layers follow dependency rules
```

### 3. Check for Circular Imports
```bash
npx madge --circular src/
```

Should show no circular dependencies.

## Common Mistakes to Avoid

| Mistake | Wrong | Right |
|---------|-------|-------|
| Service instantiates Repository | `new CatImageRepository()` | Pass in constructor |
| Controller instantiates Service | `new CatImageService()` | Pass in constructor |
| Repository imports Service | `import { Service }` | Remove import |
| Job Queue bypasses Controller | `service.insertCatImages()` | `controller.insertCatImage()` |
| Controller accesses Repository | Direct import | Go through Service |
| Any layer imports MQTT | `import MQTT` | Only Controller imports |

## File Locations Quick Reference

| What | Where |
|------|-------|
| Add data logic | `src/repositories/` |
| Add business rules | `src/services/` |
| Add public methods | `src/controllers/` |
| Create new layer | Must follow bottom-up pattern |
| Schedule tasks | `src/jobs/catImageQueue.ts` |
| Entry point | `src/index.ts` |
| API routes | `src/routes/` |

## Verification Checklist

- [ ] Repository only imports Prisma and types
- [ ] Service only imports Repository and types
- [ ] Controller only imports Service (and external systems)
- [ ] src/index.ts creates layers bottom-up
- [ ] Only Controller is exported from src/index.ts
- [ ] Job Queue calls controller methods only
- [ ] No circular imports between layers
- [ ] TypeScript compiles with `npx tsc --noEmit`
- [ ] Architecture verifies with `npx tsx src/verify-architecture.ts`

## When to Use Each Layer

### Use Repository When:
- Reading from/writing to database
- Performing database queries
- Creating, updating, or deleting records

### Use Service When:
- Implementing business rules
- Validating input data
- Transforming data between formats
- Orchestrating multiple Repository calls

### Use Controller When:
- Receiving requests from external sources
- Handling MQTT messages
- Managing external systems
- Formatting responses
- Orchestrating complex workflows

## Need Help?

1. **Architecture Reference**: See `ARCHITECTURE_REFERENCE.ts`
2. **Architecture Explanation**: See `THREE_LAYER_ARCHITECTURE.md`
3. **Full Documentation**: See `README.md`
4. **Example Usage**: See `src/index.ts`
5. **Verify Architecture**: Run `npx tsx src/verify-architecture.ts`

## Summary

**Golden Rule**: Each layer only knows about the layer BELOW it.

```
Controller knows about → Service & External Systems
Service knows about   → Repository
Repository knows about → Prisma & Database
```

This ensures:
- Easy to test (mock each layer independently)
- Easy to modify (changes in one layer don't affect others)
- Easy to understand (clear responsibilities)
- Easy to extend (add features without breaking existing code)
