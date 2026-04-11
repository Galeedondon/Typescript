/**
 * Three-Layer Architecture Flow Example
 * 
 * This file demonstrates how data flows through the three layers:
 * 
 * Request
 *   ↓
 * Controller Layer (controllers/CatImageController.ts)
 *   ├─ Coordinates business flow
 *   ├─ Handles external systems (MQTT, Redis)
 *   └─ Calls Service
 *       ↓
 * Service Layer (services/CatImageService.ts)
 *   ├─ Implements business logic
 *   ├─ Validates data
 *   └─ Calls Repository
 *       ↓
 * Repository Layer (repositories/CatImageRepository.ts)
 *   ├─ Performs database CRUD operations
 *   └─ Uses Prisma ORM
 *       ↓
 * Database (PostgreSQL)
 */

import { CatImageController } from './controllers/CatImageController.js';
import { CatImageService } from './services/CatImageService.js';
import { CatImageRepository } from './repositories/CatImageRepository.js';

// ============================================================
// ✅ CORRECT WAY: Use Controller (Top Layer)
// ============================================================
// Controller handles everything, including external systems
async function correctApproach() {
  console.log('\n✅ CORRECT: Using Controller');
  console.log('   Controller → Service → Repository → DB\n');

  const controller = new CatImageController();
  await controller.insertCatImage();
}

// ============================================================
// ⚠️ PARTIAL: Can use Service directly (Middle Layer)
// ============================================================
// Service can be used directly if you don't need external system coordination
async function partialApproach() {
  console.log('\n⚠️ PARTIAL: Using Service directly');
  console.log('   Service → Repository → DB');
  console.log('   (Skip Controller if no external systems needed)\n');

  const service = new CatImageService();
  await service.insertCatImageFromAPI();
}

// ============================================================
// ❌ WRONG: Direct Repository Usage
// ============================================================
// Don't use Repository directly - breaks the architecture!
async function wrongApproach() {
  console.log('\n❌ WRONG: Using Repository directly');
  console.log('   This breaks the three-layer architecture!\n');

  // DON'T DO THIS:
  // const repo = new CatImageRepository();
  // await repo.createCatImage(data);
  // 
  // Problems:
  // - Skips business logic layer
  // - Difficult to test
  // - Hard to maintain
  // - Data validation is missing
}

// ============================================================
// Architecture Rules
// ============================================================
// 
// 1. ✅ Controller CAN call Service
//    new CatImageController() → this.service.method()
//
// 2. ✅ Service CAN call Repository
//    new CatImageService() → this.repository.method()
//
// 3. ✅ Controller CAN coordinate multiple Services
//    new CatImageController() → this.service1 + this.service2
//
// 4. ❌ DO NOT skip layers
//    Controller → Database (wrong!)
//    Repository alone (wrong!)
//
// 5. ❌ DO NOT call downward from lower layers
//    Repository calling Service (wrong!)
//    Service calling Controller (wrong!)
//

// ============================================================
// Usage Examples by Scenario
// ============================================================

// Scenario 1: Simple API call
// Use: Controller directly
async function scenario1_SimpleAPI() {
  const controller = new CatImageController();
  // Controller → Service → Repository → DB
  await controller.insertCatImage();
}

// Scenario 2: Complex workflow (MQTT, multiple operations)
// Use: Controller directly
async function scenario2_ComplexWorkflow() {
  const controller = new CatImageController();
  // Controller orchestrates the entire MQTT flow
  // including connecting, publishing, subscribing, and inserting
  await controller.testMQTT();
}

// Scenario 3: Batch operations (Cron/Job Queue)
// Use: Controller directly
async function scenario3_BatchOperation() {
  const controller = new CatImageController();
  // The job scheduler calls controller methods
  // which handle the entire operation flow
  await controller.insertCatImage();
  await controller.testMQTT();
}

// Scenario 4: Testing Service logic in isolation
// Use: Service directly (for unit tests only)
async function scenario4_UnitTest() {
  const service = new CatImageService();
  // In tests, you might test service methods directly
  // without Controller wrapper
  const result = await service.getCatImageByCategory('cool');
  console.log('Test result:', result.length);
}

// ============================================================
// Layer Responsibilities Reference
// ============================================================
//
// CONTROLLER LAYER (controllers/CatImageController.ts)
// Responsibilities:
//  - Handle HTTP requests / Job queue callbacks
//  - Coordinate with external systems (MQTT, Redis, etc.)
//  - Orchestrate multiple operations
//  - Error handling for user-facing errors
//
// Example:
//   class CatImageController {
//     async testMQTT() {
//       // 1. Connect to MQTT
//       // 2. Subscribe
//       // 3. Call service to get data
//       // 4. Publish via MQTT
//       // 5. Handle message reception
//       // 6. Call service to save data
//     }
//   }
//

// SERVICE LAYER (services/CatImageService.ts)
// Responsibilities:
//  - Implement business logic
//  - Data validation
//  - Data transformation
//  - Coordinate Repository calls
//  - Business rule enforcement
//
// Example:
//   class CatImageService {
//     async insertCatImageFromAPI() {
//       // 1. Fetch from API
//       // 2. Validate data
//       // 3. Transform if needed
//       // 4. Call repository
//     }
//   }
//

// REPOSITORY LAYER (repositories/CatImageRepository.ts)
// Responsibilities:
//  - CRUD operations
//  - Database queries
//  - Query optimization
//  - Error handling for DB errors
//
// Example:
//   class CatImageRepository {
//     async createCatImage(data) {
//       return await this.prisma.catImage.create({ data });
//     }
//   }
//

export {
  correctApproach,
  partialApproach,
  wrongApproach,
  scenario1_SimpleAPI,
  scenario2_ComplexWorkflow,
  scenario3_BatchOperation,
  scenario4_UnitTest,
};
