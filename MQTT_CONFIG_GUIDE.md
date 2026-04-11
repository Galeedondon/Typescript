# MQTT Configuration Guide

## Overview

MQTT configuration has been refactored to use environment variables and a centralized factory pattern. This makes the configuration more flexible and maintainable.

## Configuration Files

### 1. `.env` File (Local Configuration)
This file contains your local environment variables:

```env
DATABASE_URL="postgresql://postgres:1234@localhost:5432/mydb?schema=public"

# MQTT Configuration
MQTT_BROKER_URL=mqtt://broker.emqx.io:1883
MQTT_USERNAME=emqx
MQTT_PASSWORD=public

# Redis Configuration
REDIS_HOST=localhost
REDIS_PORT=6379
```

### 2. `.env.example` File (Template)
This is a template showing all available configuration options.

### 3. `src/config/mqttConfig.ts` (Configuration Factory)
This module provides three main functions:

```typescript
// Get MQTT configuration from environment variables
export function getMQTTConfig(): MQTTConfig

// Create an MQTT client instance (recommended)
export function createMQTTClient(): MQTTClient

// Get configuration with optional overrides (for testing)
export function getMQTTConfigWithOverrides(overrides?: Partial<MQTTConfig>): MQTTConfig
```

## How It Works

### Before Refactoring (Old Way)
```typescript
// ❌ Configuration hardcoded in Controller
async testMQTT() {
  const mqttConfig = {
    brokerUrl: 'mqtt://broker.emqx.io:1883',  // Hardcoded!
    clientId: `mqttx_${Math.random()}`,
    username: 'emqx',                          // Hardcoded!
    password: 'public',                        // Hardcoded!
  };
  const mqttClient = new MQTTClient(mqttConfig);
}
```

**Problems:**
- Configuration is hardcoded in the code
- Can't change configuration without modifying code
- Difficult to use different configurations for dev/prod
- Secrets are in the codebase

### After Refactoring (New Way)
```typescript
// ✅ Configuration from environment, client created by factory
async testMQTT() {
  const mqttClient = createMQTTClient();  // Uses .env variables
  // ...
}
```

**Benefits:**
- Configuration is in `.env` file (not in code)
- Easy to change configuration without modifying code
- Different configurations for dev/prod
- Secrets are in `.env.local` (not committed to git)

## Usage Examples

### Basic Usage - Recommended for Production
```typescript
import { createMQTTClient } from '../config/mqttConfig.js';

// Create client using environment variables
const client = createMQTTClient();
await client.connect();
await client.publish('/topic', 'message', 1);
await client.disconnect();
```

### Get Configuration
```typescript
import { getMQTTConfig } from '../config/mqttConfig.js';

const config = getMQTTConfig();
console.log(config.brokerUrl);    // From MQTT_BROKER_URL env var
console.log(config.username);     // From MQTT_USERNAME env var
console.log(config.password);     // From MQTT_PASSWORD env var
```

### Testing with Override
```typescript
import { getMQTTConfigWithOverrides, createMQTTClient } from '../config/mqttConfig.js';

// Override broker URL for testing
const testConfig = getMQTTConfigWithOverrides({
  brokerUrl: 'mqtt://test-broker.local:1883'
});

const testClient = new MQTTClient(testConfig);
// ...
```

## Environment Variable Reference

| Variable | Purpose | Example |
|----------|---------|---------|
| `MQTT_BROKER_URL` | MQTT broker address | `mqtt://broker.emqx.io:1883` |
| `MQTT_USERNAME` | MQTT username | `emqx` |
| `MQTT_PASSWORD` | MQTT password | `public` |
| `DATABASE_URL` | PostgreSQL connection | `postgresql://user:pass@host/db` |
| `REDIS_HOST` | Redis server host | `localhost` |
| `REDIS_PORT` | Redis server port | `6379` |

## How Controller Uses MQTT

### In `src/controllers/CatImageController.ts`

```typescript
import { createMQTTClient } from '../config/mqttConfig.js';

export class CatImageController {
  async testMQTT() {
    // Create client from environment configuration
    const mqttClient = createMQTTClient();
    
    try {
      await mqttClient.connect();
      // ... rest of MQTT operations
    } finally {
      await mqttClient.disconnect();
    }
  }
}
```

**Architecture Flow:**
```
Controller imports from
    ↓
src/config/mqttConfig.ts (Factory)
    ├─ reads from
    │   ↓
    │ process.env (Environment Variables)
    │   ↓
    │ .env file
    │
    └─ creates
        ↓
    MQTTClient instance
```

## Configuration Validation

Use the environment validator to check configuration:

```typescript
import { validateEnvironmentConfig, logConfigSummary } from '../config/envValidator.js';

// Validate that all required variables are set
validateEnvironmentConfig();

// Log configuration summary (without sensitive values)
logConfigSummary();
```

**Output:**
```
✅ All environment variables configured correctly

📋 Configuration Summary:
   🗄️  Database: postgresql://postgres:1234@...
   🔌 MQTT Broker: mqtt://broker.emqx.io:1883
   👤 MQTT User: emqx
   🔴 Redis: localhost:6379
```

## Setup Steps

### 1. Copy Template
```bash
cp .env.example .env
```

### 2. Update Values
Edit `.env` with your specific configuration:
```env
MQTT_BROKER_URL=mqtt://your-broker:1883
MQTT_USERNAME=your-username
MQTT_PASSWORD=your-password
```

### 3. Verify Setup
```bash
# TypeScript compilation
npx tsc --noEmit

# Architecture validation
npx tsx src/verify-architecture.ts
```

### 4. Start Scheduler
```bash
npm run scheduler
```

## Common Issues

### Missing Environment Variables
**Error:** `MQTT_BROKER_URL is not set in environment variables`

**Solution:**
1. Check that `.env` file exists
2. Verify variable names are correct (case-sensitive)
3. Restart the application after changing `.env`

### Different Configuration for Different Environments

```bash
# For development
MQTT_BROKER_URL=mqtt://dev-broker:1883

# For staging
MQTT_BROKER_URL=mqtt://staging-broker:1883

# For production
MQTT_BROKER_URL=mqtt://prod-broker:1883
```

Just change the value in `.env` without modifying code.

## Architecture Benefits

### Configuration Isolation
- Configuration is separate from code
- Easy to find all configuration variables in one place

### Environment Flexibility
- Different configuration per environment (dev/staging/prod)
- No code changes needed to switch environments

### Secret Management
- Secrets in `.env` (not committed to git)
- Use `.env.local` for local overrides
- Production secrets managed by deployment system

### Testability
- Can override configuration for testing
- Can mock MQTT broker without code changes

### Maintainability
- Clear factory pattern
- Centralized MQTT client creation
- Easy to add new configuration options

## Next Steps

1. ✅ Configuration is now in `src/config/mqttConfig.ts`
2. ✅ Controller uses `createMQTTClient()` from config
3. ✅ Environment variables are in `.env` file
4. Run scheduler: `npm run scheduler`
5. Monitor MQTT operations in logs

## Files Modified

- `src/controllers/CatImageController.ts` - Now uses `createMQTTClient()`
- `src/config/mqttConfig.ts` - New configuration factory
- `src/config/envValidator.ts` - New environment validator
- `.env` - Updated with MQTT configuration
- `.env.example` - Template for configuration

## Architecture Maintained

✅ The three-layer architecture is unchanged:
- Controller still only calls Service
- Configuration is handled separately (not breaking the architecture)
- Repository and Service layers are unaffected
