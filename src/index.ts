/**
 * Main Entry Point - Three-Layer Architecture
 * 
 * This file demonstrates the CORRECT way to use the three-layer architecture:
 * 
 * ┌──────────────────────────────────────────────────────────┐
 * │                    JOB QUEUE / API ROUTES                │
 * │            (Entry points to the application)             │
 * └──────────────────────────────────┬──────────────────────┘
 *                                    │ calls only
 *                                    ▼
 * ┌──────────────────────────────────────────────────────────┐
 * │                      CONTROLLER LAYER                    │
 * │            Orchestrates flows & external systems         │
 * │  ┌────────────────────────────────────────────────────┐  │
 * │  │ - Receives requests from Job Queue / API Routes   │  │
 * │  │ - Handles external systems (MQTT, Redis, etc)     │  │
 * │  │ - Calls Service Layer for business logic          │  │
 * │  │ - Returns results to caller                       │  │
 * │  └────────────────────────────────────────────────────┘  │
 * └──────────────────────────────────┬──────────────────────┘
 *                                    │ calls only
 *                                    ▼
 * ┌──────────────────────────────────────────────────────────┐
 * │                       SERVICE LAYER                      │
 * │            Implements business logic & validation        │
 * │  ┌────────────────────────────────────────────────────┐  │
 * │  │ - Receives requests from Controller                │  │
 * │  │ - Implements business rules & validation           │  │
 * │  │ - Calls Repository for data operations             │  │
 * │  │ - Returns processed results                        │  │
 * │  └────────────────────────────────────────────────────┘  │
 * └──────────────────────────────────┬──────────────────────┘
 *                                    │ calls only
 *                                    ▼
 * ┌──────────────────────────────────────────────────────────┐
 * │                    REPOSITORY LAYER                      │
 * │               Handles all database operations            │
 * │  ┌────────────────────────────────────────────────────┐  │
 * │  │ - Receives data requests from Service              │  │
 * │  │ - Performs CRUD operations via Prisma              │  │
 * │  │ - Returns raw data without processing              │  │
 * │  └────────────────────────────────────────────────────┘  │
 * └──────────────────────────────────┬──────────────────────┘
 *                                    │
 *                                    ▼
 * ┌──────────────────────────────────────────────────────────┐
 * │              DATABASE (PostgreSQL via Prisma)            │
 * └──────────────────────────────────────────────────────────┘
 */

import { CatImageRepository } from './repositories/CatImageRepository';
import { CatImageService } from './services/CatImageService';
import { CatImageController } from './controllers/CatImageController';

// ============================================================
// INITIALIZATION - CREATE LAYER INSTANCES (Bottom-Up)
// ============================================================

/**
 * IMPORTANT: Create layers in this order (bottom-up):
 * 1. Repository (depends only on Prisma)
 * 2. Service (depends on Repository)
 * 3. Controller (depends on Service)
 */

// Step 1: Create Repository (bottom layer)
// Repository only needs Prisma client
const catImageRepository = new CatImageRepository();

// Step 2: Create Service (middle layer)
// Service only needs Repository
const catImageService = new CatImageService(catImageRepository);

// Step 3: Create Controller (top layer)
// Controller only needs Service (and optional external systems)
const catImageController = new CatImageController(catImageService);

// ============================================================
// EXPORTS - EXPOSE ONLY THE CONTROLLER
// ============================================================

/**
 * IMPORTANT: Only export the Controller!
 * 
 * Never export Service or Repository directly to external consumers
 * (Job Queue, API Routes, etc). This enforces the architecture.
 * 
 * All external code should only interact with the Controller.
 */
export { catImageController };
export default catImageController;

// ============================================================
// USAGE PATTERNS (How external code should use the layers)
// ============================================================

/**
 * ✅ CORRECT: Job Queue or API Route using the Controller
 * 
 * This is how external code SHOULD interact with the application:
 * 
 * import { catImageController } from './index';
 * 
 * // Job Queue calls Controller method directly
 * await catImageController.insertCatImage();
 */

/**
 * ❌ WRONG: Never call Service or Repository directly
 * 
 * import { catImageService } from './index';  // ❌ Don't do this
 * await catImageService.insertCatImageFromAPI();
 * 
 * import { catImageRepository } from './index';  // ❌ Don't do this
 * await catImageRepository.createCatImage(data);
 */

// ============================================================
// ARCHITECTURE RULES - REMEMBER THESE!
// ============================================================

/**
 * RULE 1: Unidirectional Dependencies
 * ✅ Controller → Service → Repository → Prisma → Database
 * ❌ Never go backwards (Repository → Service, etc)
 * ❌ Never skip layers (Controller → Repository directly)
 * 
 * RULE 2: Dependency Injection
 * ✅ Pass dependencies in constructor (see above)
 * ❌ Never instantiate dependencies inside the layer
 * ❌ Never use global instances
 * 
 * RULE 3: Each Layer's Responsibility
 * 
 * REPOSITORY (Data Access):
 * ├─ CREATE: Insert records into database via Prisma
 * ├─ READ: Query records from database
 * ├─ UPDATE: Modify records in database
 * └─ DELETE: Remove records from database
 * 
 * SERVICE (Business Logic):
 * ├─ Validate input data
 * ├─ Transform and process data
 * ├─ Apply business rules
 * ├─ Orchestrate Repository calls
 * └─ Handle errors gracefully
 * 
 * CONTROLLER (Orchestration):
 * ├─ Receive requests from external sources
 * ├─ Manage external systems (MQTT, Redis, etc)
 * ├─ Call Service for business logic
 * ├─ Format responses for clients
 * └─ Handle HTTP status codes (if API endpoint)
 * 
 * RULE 4: What Each Layer CAN Import
 * 
 * Repository imports: Prisma, Types, Utilities
 * Service imports: Repository, Types, Utilities
 * Controller imports: Service, External Systems, Types, Utilities
 */

// ============================================================
// FLOW EXAMPLES - Trace how requests flow through layers
// ============================================================

/**
 * Example 1: insertCatImage() - Simple Flow
 * 
 * Job Queue:
 * └─> catImageController.insertCatImage()
 *     └─> catImageService.insertCatImageFromAPI()
 *         └─> catImageRepository.createCatImage()
 *             └─> Prisma.catImage.create()
 *                 └─> Database INSERT
 *                     └─> Return inserted data back up the chain
 */

/**
 * Example 2: getCatImageByCategory() - Query Flow
 * 
 * API Route:
 * └─> catImageController.getCatImageByCategory('cool')
 *     └─> catImageService.getCatImageByCategory('cool')
 *         └─> catImageRepository.getCatImageByCategory('cool')
 *             └─> Prisma.catImage.findMany()
 *                 └─> Database SELECT
 *                     └─> Return data back up the chain
 */

/**
 * Example 3: testMQTT() - Complex Flow with External Systems
 * 
 * Job Queue:
 * └─> catImageController.testMQTT()
 *     ├─> MQTT Client (external system)
 *     │   ├─> Connect to broker
 *     │   └─> Subscribe to topics
 *     ├─> catImageService.getCatImageByCategory()
 *     │   └─> catImageRepository.getCatImageByCategory()
 *     ├─> MQTT Publish message
 *     ├─> Wait for messages
 *     └─> catImageService.insertSubCatImages()
 *         └─> catImageRepository.createSubCatImage()
 */

// ============================================================
// EXAMPLE USAGE (Uncomment to run)
// ============================================================

async function demonstrateArchitecture() {
  console.log('\n========================================');
  console.log('   Three-Layer Architecture Demonstration');
  console.log('   Entry: Controller → Service → Repository');
  console.log('========================================\n');

  // Example 1: Insert from API
  try {
    console.log('📌 Running: insertCatImage()');
    await catImageController.insertCatImage();
    console.log('✅ Completed\n');
  } catch (error) {
    console.error('❌ Error:', error);
  }

  // Example 2: Query by category
  try {
    console.log('📌 Running: getCatImageByCategory()');
    const cats = await catImageController.getCatImageByCategory('cool');
    console.log(`✅ Found ${cats.length} cat images\n`);
  } catch (error) {
    console.error('❌ Error:', error);
  }

  console.log('========================================');
  console.log('   For automated job scheduling, run:');
  console.log('   npm run scheduler');
  console.log('========================================\n');
}

// Uncomment to run the demonstration
// demonstrateArchitecture().catch(console.error);
