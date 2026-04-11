/**
 * PRACTICAL EXAMPLE: How Three Layers Work Together
 * 
 * This file demonstrates a real use case from your codebase
 * showing how data flows through all three layers.
 */

// ============================================================
// SCENARIO: Job Queue wants to insert cat images
// ============================================================

/**
 * STEP 1: Job Queue (External Entry Point)
 * 
 * Location: src/jobs/catImageQueue.ts
 */
class JobQueue {
  async executJob(jobName: string) {
    // Job Queue ONLY knows about Controller
    // It never imports Service or Repository
    const catImageController = require('./index').catImageController;

    if (jobName === 'insertCatImage') {
      // Call Controller method
      // ✅ CORRECT: Using Controller
      await catImageController.insertCatImage();

      // ❌ WRONG: Using Service directly (don't do this!)
      // const service = require('./services/CatImageService');
      // await service.insertCatImageFromAPI();

      // ❌ WRONG: Using Repository directly (never do this!)
      // const repo = require('./repositories/CatImageRepository');
      // await repo.createCatImage(data);
    }
  }
}

/**
 * STEP 2: Controller Layer (Orchestration)
 * 
 * Location: src/controllers/CatImageController.ts
 * Responsibility: Receives request → Calls Service → Returns result
 */
class CatImageController {
  private service: CatImageService;

  constructor(service: CatImageService) {
    this.service = service;
    // ✅ CORRECT: Constructor dependency injection
    // ✅ CORRECT: Controller only knows about Service
    // ❌ Never: Don't create Service here, receive it as parameter
  }

  async insertCatImage() {
    console.log('🎮 CONTROLLER: insertCatImage() called');

    try {
      // Controller coordinates the flow
      // ✅ CORRECT: Calls Service method
      const result = await this.service.insertCatImageFromAPI();
      console.log('🎮 CONTROLLER: Operation successful');
      return result;

      // ❌ WRONG: Controller should NEVER access Repository
      // const image = await this.repository.createCatImage(data);

      // ✅ OK: Controller CAN use external systems
      // const mqtt = new MQTTClient();
      // await mqtt.publish(result);
    } catch (error) {
      console.error('🎮 CONTROLLER: Error occurred:', error);
      throw error;
    }
  }
}

/**
 * STEP 3: Service Layer (Business Logic)
 * 
 * Location: src/services/CatImageService.ts
 * Responsibility: Business logic → Validation → Calls Repository
 */
class CatImageService {
  private repository: CatImageRepository;

  constructor(repository: CatImageRepository) {
    this.repository = repository;
    // ✅ CORRECT: Constructor dependency injection
    // ✅ CORRECT: Service only knows about Repository
    // ❌ Never: Don't create Repository here, receive it as parameter
  }

  async insertCatImageFromAPI() {
    console.log('🧠 SERVICE: insertCatImageFromAPI() called');

    try {
      // Service implements business logic
      // Step 1: Fetch from external API
      console.log('🧠 SERVICE: Fetching data from CataAS API');
      const res = await fetch('https://cataas.com/cat?json=true');
      const cat = await res.json();

      // Step 2: Transform data
      console.log('🧠 SERVICE: Transforming data');
      const catData = {
        id: cat.id,
        tags: cat.tags || [],
        created_at: new Date().toISOString(),
        url: cat.url,
        mimetype: cat.mimetype,
      };

      // Step 3: Validate
      console.log('🧠 SERVICE: Validating data');
      if (!catData.id || !catData.url) {
        throw new Error('Invalid cat data');
      }

      // Step 4: Call Repository
      // ✅ CORRECT: Service only calls Repository
      console.log('🧠 SERVICE: Calling Repository to save data');
      const newCatData = await this.repository.createCatImage(catData);

      console.log('🧠 SERVICE: Operation successful');
      return newCatData;

      // ❌ WRONG: Service should NEVER use MQTT or Redis
      // await mqttClient.publish(data);

      // ❌ WRONG: Service should NEVER use Controller
      // await this.controller.someMethod();
    } catch (error) {
      console.error('🧠 SERVICE: Error occurred:', error);
      throw error;
    }
  }
}

/**
 * STEP 4: Repository Layer (Data Access)
 * 
 * Location: src/repositories/CatImageRepository.ts
 * Responsibility: Database operations using Prisma
 */
class CatImageRepository {
  private prisma: any; // PrismaClient

  constructor(prisma?: any) {
    this.prisma = prisma || new PrismaClient();
    // ✅ CORRECT: Repository only knows about Prisma
  }

  async createCatImage(catData: any) {
    console.log('💾 REPOSITORY: createCatImage() called');

    try {
      // Repository only does database operations
      // ✅ CORRECT: Using Prisma for database access
      console.log('💾 REPOSITORY: Inserting into database');
      const newCat = await this.prisma.catImage.create({
        data: catData,
      });

      console.log('💾 REPOSITORY: Insert successful');
      return newCat;

      // ❌ WRONG: Repository should NEVER have business logic
      // if (catData.tags.length > 5) { ... }

      // ❌ WRONG: Repository should NEVER use Service/Controller
      // await this.service.someMethod();

      // ❌ WRONG: Repository should NEVER use external systems
      // await mqttClient.publish(data);
    } catch (error) {
      console.error('💾 REPOSITORY: Database error:', error);
      throw error;
    }
  }
}

// ============================================================
// STEP 5: Database (PostgreSQL)
// ============================================================
/**
 * PostgreSQL Database
 * - Receives INSERT command from Prisma
 * - Inserts the cat image data
 * - Returns confirmation
 */

// ============================================================
// COMPLETE FLOW VISUALIZATION
// ============================================================

/**
 * When Job Queue calls insertCatImage:
 * 
 * Job Queue (src/jobs/catImageQueue.ts)
 * ├─ Calls: await catImageController.insertCatImage()
 * │
 * └─> Controller (src/controllers/CatImageController.ts)
 *     ├─ Logs: 🎮 CONTROLLER: insertCatImage() called
 *     ├─ Calls: await this.service.insertCatImageFromAPI()
 *     │
 *     └─> Service (src/services/CatImageService.ts)
 *         ├─ Logs: 🧠 SERVICE: insertCatImageFromAPI() called
 *         ├─ Fetches from: https://cataas.com/cat?json=true
 *         ├─ Transforms: Raw JSON → CatImageDTO
 *         ├─ Validates: Check required fields
 *         ├─ Calls: await this.repository.createCatImage(catData)
 *         │
 *         └─> Repository (src/repositories/CatImageRepository.ts)
 *             ├─ Logs: 💾 REPOSITORY: createCatImage() called
 *             ├─ Calls: await this.prisma.catImage.create(data)
 *             │
 *             └─> Prisma ORM
 *                 └─> PostgreSQL Database
 *                     └─> INSERT INTO cat_images (...) VALUES (...)
 *                         └─> Database executes
 *                             └─> Returns: { id, tags, created_at, url, mimetype }
 *                                 └─ Back through Repository
 *                                    └─ Back through Service
 *                                       └─ Back through Controller
 *                                          └─ Back to Job Queue
 */

// ============================================================
// KEY OBSERVATIONS
// ============================================================

/**
 * OBSERVATION 1: Unidirectional Flow
 * - Job Queue → Controller → Service → Repository → Database
 * - NEVER goes backwards!
 * - Job Queue never calls Service directly
 * - Service never calls Controller
 * - Repository never calls Service
 */

/**
 * OBSERVATION 2: Each Layer's Responsibility
 * - Job Queue: Decides WHEN to run
 * - Controller: Coordinates HOW to run
 * - Service: Implements WHAT to do
 * - Repository: Accesses WHERE data is
 */

/**
 * OBSERVATION 3: Data Transformation
 * - Raw API data (cat) → Service transforms it
 * - Transformed data → Repository saves it
 * - Saved data → Repository returns it
 * - Returned data → Service returns it
 * - Service result → Controller returns it
 * - Controller result → Job Queue receives it
 */

/**
 * OBSERVATION 4: Error Handling
 * - Any layer can throw an error
 * - Error bubbles up through all layers
 * - Each layer logs its own errors
 * - Final caller (Job Queue) handles the error
 */

/**
 * OBSERVATION 5: Testing Benefits
 * - Can test Repository independently (mock Prisma)
 * - Can test Service independently (mock Repository)
 * - Can test Controller independently (mock Service)
 * - Each layer is isolated and mockable
 */

// ============================================================
// INITIALIZATION (src/index.ts)
// ============================================================

/**
 * How the system is initialized:
 * 
 * 1. Create Repository (base layer, no dependencies)
 *    const repo = new CatImageRepository();
 * 
 * 2. Create Service (depends on Repository)
 *    const service = new CatImageService(repo);
 * 
 * 3. Create Controller (depends on Service)
 *    const controller = new CatImageController(service);
 * 
 * 4. Export ONLY Controller
 *    export { controller };
 * 
 * 5. Job Queue imports Controller
 *    import { catImageController } from './index';
 */

// ============================================================
// COMPARISON: CORRECT vs WRONG
// ============================================================

/**
 * ✅ CORRECT: Using the three layers properly
 * 
 * Job Queue
 *   └─ Calls catImageController.insertCatImage()
 *      └─ Controller calls catImageService.insertCatImageFromAPI()
 *         └─ Service calls catImageRepository.createCatImage()
 *            └─ Repository calls Prisma.catImage.create()
 * 
 * Benefits:
 * - Easy to test each layer independently
 * - Easy to modify Repository without touching Service
 * - Easy to modify Service without touching Controller
 * - Clear separation of concerns
 */

/**
 * ❌ WRONG: Bypassing layers
 * 
 * Job Queue
 *   └─ Calls catImageService.insertCatImageFromAPI() directly
 *      └─ Service calls catImageRepository.createCatImage()
 *         └─ Repository calls Prisma.catImage.create()
 * 
 * Problems:
 * - No orchestration layer
 * - Can't easily add MQTT or Redis logic
 * - Harder to test Service without Job Queue context
 * - Controller layer is useless
 */

/**
 * ❌ VERY WRONG: Direct database access
 * 
 * Job Queue
 *   └─ Calls catImageRepository.createCatImage() directly
 *      └─ Repository calls Prisma.catImage.create()
 * 
 * Problems:
 * - No business logic layer (no validation!)
 * - No orchestration (no MQTT integration!)
 * - Impossible to test without database
 * - All layers are bypassed
 */

// ============================================================
// SUMMARY: Remember This!
// ============================================================

/**
 * GOLDEN RULE:
 * Each layer ONLY knows about the layer directly BELOW it.
 * 
 * Controller knows about → Service (and external systems)
 * Service knows about    → Repository
 * Repository knows about → Prisma
 * 
 * This ensures:
 * ✅ Changes in Repository don't break Service
 * ✅ Changes in Service don't break Controller
 * ✅ Easy to test each layer independently
 * ✅ Easy to replace layers (e.g., database)
 * ✅ Code is maintainable and extensible
 */

export {}; // This is just a documentation file
