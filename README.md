# TypeScript + Node.js + Prisma + PostgreSQL + MQTT + Redis Job Queue

A modern backend API built with TypeScript, Express, Prisma ORM, PostgreSQL database, MQTT for real-time messaging, and Redis for automated task scheduling.

## Description

This project provides:
- **TypeScript** for type safety
- **Express.js** for REST API routing
- **Prisma ORM** for database management
- **PostgreSQL** for persistent data storage
- **MQTT** for real-time message publishing/subscription
- **Redis + BullMQ** for automated job queue and task scheduling
- **ESM modules** for modern JavaScript

## Flow

### 系統整體流程圖

```mermaid
 
flowchart TD
    A[Redis Job Queue\n 依序執行所有任務] 
    --> B[排程兩個定時任務]
    
    
    B --> C[Job 1：每 5 秒執行一次]
    B --> D[Job 2：每 5 分鐘執行一次]

    %% ===== Job 1：抓取貓咪資料 =====
    C --> E[呼叫 CATAAS 公開 API]
    E --> F[取得貓咪圖片 JSON]
    F --> G[將資料存入PG資料庫\nCatImages 表]

    %% ===== Job 2：MQTT 訂閱與發布模擬 =====
    D --> H[啟動 MQTT Subscriber\n訂閱 Topic: /Galeedondon/mqtt/cat/$category]
    H --> I[等待接收訊息]

    I --> J[觸發 MQTT Publisher]
    J --> K[取得一筆貓咪資料\n 來自PG資料庫]
    K --> L[發佈訊息到 MQTT\n Topic: /Galeedondon/mqtt/cat/$category]

    L --> M[Subscriber 收到訊息]
    M --> N{檢查資料是否已存在於資料庫？}

    N -->|是 - 重複| O[僅記錄告警\n不存入資料庫]
    N -->|否 - 新資料| P[將資料新增至資料庫\n CatImages 表]

    %% 樣式調整
    classDef queue fill:#22c55e,stroke:#166534,stroke-width:2px,color:white;
    classDef job1 fill:#3b82f6,stroke:#1e40af,color:white;
    classDef job2 fill:#eab308,stroke:#854d0e,color:white;
    classDef check fill:#ec4899,stroke:#9f1239,color:white;

    class A queue
    class C job1
    class D job2
    class N check
```

## Features

### 📊 Core Features
- CRUD API for user data management
- PostgreSQL database integration
- Type-safe TypeScript codebase

### 📡 MQTT Integration
- Real-time message publishing and subscription
- Automatic data insertion from MQTT messages
- Support for multiple topics and QoS levels

### 🤖 Automated Job Queue (Redis)
- **insertCatImage**: Automatically fetches cat images every 30 seconds
- **testMQTT**: Runs MQTT publish/subscribe tests every 5 minutes
- Graceful job handling with retry logic
- Real-time job status monitoring

## Prerequisites

- Node.js v24.14.1 or higher
- PostgreSQL database running on localhost:5432
- Redis server (local or Docker)
- Docker (optional, for running Redis in container)
- npm or yarn package manager

## Installation

### 1. Clone and install dependencies
```bash
npm install
```

### 2. Configure environment variables
Create or update the `.env` file:
```
DATABASE_URL="postgresql://postgres:1234@localhost:5432/mydb?schema=public"
REDIS_HOST=localhost
REDIS_PORT=6379
```

### 3. Create database tables
```bash
npx prisma migrate dev --name init
```

## Usage

### Run the API server
```bash
npm run dev
```
This starts the development server with hot-reload using `tsx watch` on port 3000.

### Run the MQTT test
```bash
npx tsx src/routes/myTestMqtt.ts
```
This executes MQTT operations:
- Publishes cat images to a topic
- Subscribes to receive messages
- Automatically inserts received data into the database

### Run automated job scheduler (RECOMMENDED)

The **Redis Job Queue** system automatically handles all recurring tasks:

#### Step 1: Start Redis
```bash
# Using Docker (Recommended)
docker run -d -p 6379:6379 --name redis-job-queue redis:latest

# Or on Windows/macOS without Docker
redis-server
```

#### Step 2: Start the scheduler
```bash
npm run scheduler
```

Output:
```
✅ Redis 连接成功
🧹 已清空旧任务
📅 已添加定时任务: insertCatImage (每30秒执行)
📅 已添加定时任务: testMQTT (每5分钟执行)

🚀 定时任务已启动！
   - insertCatImage: 每30秒执行一次
   - testMQTT: 每5分钟执行一次
```

#### Step 3: Monitor execution
The system will automatically:
- Insert cat images every 30 seconds
- Run MQTT tests every 5 minutes
- Log all operations with timestamps
- Handle errors gracefully

Stop with `Ctrl + C`:
```
📛 收到关闭信号，正在停止任务...
✅ 定时任务已停止
```

### Development scripts
```bash
npm run dev              # Start API server with hot-reload
npm run scheduler        # Start job scheduler
npm run scheduler:watch  # Start scheduler with auto-restart
npm run build           # Compile TypeScript
npm start              # Run compiled production code
```

## Project Structure

```
src/
  ├── routes/
  │   ├── index.ts              # CRUD operations example
  │   ├── mqtt.ts               # MQTT client implementation
  │   └── myTestMqtt.ts         # MQTT integration with database
  ├── jobs/
  │   └── catImageQueue.ts      # Redis job queue configuration
  ├── generated/
  │   └── prisma/               # Auto-generated Prisma client
  ├── scheduler.ts              # Job scheduler entry point
  └── index.ts                  # Main API entry point

prisma/
  ├── schema.prisma             # Database schema definition
  └── migrations/               # Database migration history

dist/                           # Compiled JavaScript (auto-generated)
package.json                    # Dependencies and npm scripts
tsconfig.json                   # TypeScript configuration
```

## Database Schema

The User model includes:
- `id` - Auto-incrementing primary key
- `name` - User's name
- `email` - Unique email address
- `createdAt` - Timestamp of user creation

### Adding New Database Tables

To add a new database table, follow these steps:

#### 1. Modify the Prisma Schema
Edit `prisma/schema.prisma` and add your new model. Example - adding a CatImage table:

```prisma
model CatImage {
  id        String   @id @default(cuid())
  tags      String[]
  created_at DateTime @default(now())
  url       String
  mimetype  String
  
  @@map("cat_images")
}
```

#### 2. Create and Apply Migration
Run the migration command to generate and apply the changes:

```bash
npx prisma migrate dev --name add_cat_image
```

Replace `add_cat_image` with a descriptive name for your migration. Prisma will:
- Generate a migration file in `prisma/migrations/`
- Apply the migration to your PostgreSQL database

#### 3. Regenerate Prisma Client (optional but recommended)
```bash
npx prisma generate
```

This generates updated TypeScript types based on your schema changes.

#### 4. Use in Your Code
Import and use the generated types in your TypeScript code:

```typescript
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Create
await prisma.catImage.create({
  data: {
    id: '123',
    tags: ['cute', 'black'],
    url: 'https://example.com/image.jpg',
    mimetype: 'image/jpeg'
  }
});

// Read
const images = await prisma.catImage.findMany();
```

## Troubleshooting

### Redis Connection Error
```
❌ 启动定时任务失败: connect ECONNREFUSED 127.0.0.1:6379
```
**Solution:** Ensure Redis is running:
```bash
# Check if Redis container is running
docker ps | findstr redis

# Or start Redis manually
redis-server
```

### "Cannot find module '@prisma/client'" error
1. Ensure Prisma client is generated:
   ```bash
   npx prisma generate
   ```
2. Check that `tsconfig.json` has `"module": "ESNext"` for ESM support

### Database connection errors
1. Verify PostgreSQL is running on localhost:5432
2. Check DATABASE_URL in `.env` file
3. Ensure the database and user exist

### Port already in use
The API uses port 3000 by default. Check if another process is using this port and either stop it or modify the port in your code.

### MQTT Connection Timeout
Ensure the MQTT broker (emqx.io) is accessible from your network. The public broker may have rate limits.

## Configuration

### Modify Job Schedule Frequency

Edit `src/jobs/catImageQueue.ts` to change task intervals:

```typescript
// Change insertCatImage frequency
await catImageQueue.add(
  'insert-cat-image',
  { timestamp: new Date().toISOString() },
  {
    repeat: {
      every: 60 * 1000,  // Change to 1 minute
    },
    // ...
  }
);

// Change testMQTT frequency
await catImageQueue.add(
  'mqtt-test',
  { timestamp: new Date().toISOString() },
  {
    repeat: {
      every: 10 * 60 * 1000,  // Change to 10 minutes
    },
    // ...
  }
);
```

Common intervals:
- 30 seconds: `30 * 1000`
- 1 minute: `60 * 1000`
- 5 minutes: `5 * 60 * 1000`
- 1 hour: `60 * 60 * 1000`

## Development

### Useful Prisma commands
```bash
npx prisma studio        # Open Prisma Studio to browse data
npx prisma generate      # Regenerate Prisma client
npx prisma migrate dev   # Create and apply new migrations
npx prisma db push       # Push schema to database
```

### Useful Redis commands
```bash
# Check if Redis is running
redis-cli ping

# View all keys
redis-cli KEYS "*"

# View job queue information
redis-cli LRANGE bull:cat-image-jobs:log 0 -1

# Clear all data
redis-cli FLUSHALL
```

### Docker commands for Redis
```bash
# Start Redis container
docker run -d -p 6379:6379 --name redis-job-queue redis:latest

# Stop Redis container
docker stop redis-job-queue

# Start existing container
docker start redis-job-queue

# View container logs
docker logs redis-job-queue

# Remove container
docker rm redis-job-queue
```

## Architecture

### MQTT Flow
1. `insertCatImage()` fetches cat images from cataas API
2. `testMQTT()` publishes images to MQTT broker
3. `testMQTT()` subscribes to receive the messages
4. `subCatImage()` automatically inserts received data into `subCatImage` table

### Job Queue Flow
1. **Redis** stores job definitions and execution history
2. **BullMQ** manages job scheduling and execution
3. **Worker** processes jobs and calls corresponding functions
4. **QueueEvents** monitors and logs job completion/failure
5. System recovers gracefully on restart

## Dependencies

- `@prisma/client` - ORM for database management
- `@types/mqtt` - TypeScript types for MQTT
- `bullmq` - Redis-backed job queue
- `ioredis` - Redis client for Node.js
- `mqtt` - MQTT client library
- `express` - Web framework
- `cors` - Cross-origin resource sharing
- `dotenv` - Environment variable management
- `tsx` - TypeScript execution for development

## Test and Deploy

- **Development**: Use `npm run dev` for hot-reload API and `npm run scheduler` for job queue
- **Production Build**: Use `npm run build && npm start`
- **Job Scheduler**: Can be deployed separately with `npm run scheduler`
## Authors
- Galeedondon 

## License
All rights reserved
