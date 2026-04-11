/**
 * Main Entry Point - Demonstrates Three-Layer Architecture
 *
 * Flow: Controller → Service → Repository → Database
 *
 * This file shows how the three layers work together:
 * - Controller: Coordinates business flow
 * - Service: Implements business logic
 * - Repository: Handles database operations
 */
import { CatImageController } from './controllers/CatImageController.js';
// ============================================================
// Initialize Controller (Top Layer)
// ============================================================
// Controller is the entry point that uses Service
const catImageController = new CatImageController();
// ============================================================
// Example 1: Insert Cat Image from API
// ============================================================
async function exampleInsertCatImage() {
    console.log('\n📌 Example 1: Insert Cat Image from API');
    console.log('Flow: Controller → Service → Repository → Database\n');
    try {
        // Controller calls this method
        // ↓ Controller.insertCatImage()
        //   ↓ Service.insertCatImageFromAPI()
        //     ↓ Repository.createCatImage()
        //       ↓ Database
        await catImageController.insertCatImage();
        console.log('✅ Example 1 completed\n');
    }
    catch (error) {
        console.error('❌ Example 1 failed:', error);
    }
}
// ============================================================
// Example 2: Get Cat Images by Category
// ============================================================
async function exampleGetCatImages() {
    console.log('\n📌 Example 2: Get Cat Images by Category');
    console.log('Flow: Controller → Service → Repository → Database\n');
    try {
        // Controller calls this method with category parameter
        // ↓ Controller.getCatImageByCategory('cool')
        //   ↓ Service.getCatImageByCategory('cool')
        //     ↓ Repository.getCatImageByCategory('cool')
        //       ↓ Database Query
        const catImages = await catImageController.getCatImageByCategory('cool');
        console.log(`Found ${catImages.length} cat images\n`);
        console.log('✅ Example 2 completed\n');
    }
    catch (error) {
        console.error('❌ Example 2 failed:', error);
    }
}
// ============================================================
// Example 3: MQTT Test (Complex Flow)
// ============================================================
async function exampleTestMQTT() {
    console.log('\n📌 Example 3: MQTT Publish & Subscribe Test');
    console.log(`Flow: Controller orchestrates entire MQTT flow
    1. Connects to MQTT Broker
    2. Subscribes to topic
    3. Publishes message via Service
    4. Receives message
    5. Inserts data via Service → Repository
    6. Disconnects\n`);
    try {
        // Controller coordinates complex flow
        // ↓ Controller.testMQTT()
        //   ├─ MQTT Connection
        //   ├─ Service.getCatImageByCategory()
        //   │   └─ Repository.getCatImageByCategory()
        //   ├─ MQTT Publish
        //   ├─ MQTT Subscribe & Receive
        //   └─ Service.insertSubCatImages()
        //      └─ Repository.createSubCatImage()
        await catImageController.testMQTT();
        console.log('\n✅ Example 3 completed\n');
    }
    catch (error) {
        console.error('❌ Example 3 failed:', error);
    }
}
// ============================================================
// Main Function - Choose Examples to Run
// ============================================================
async function main() {
    console.log('\n========================================');
    console.log('   Three-Layer Architecture Demo');
    console.log('   Controller → Service → Repository');
    console.log('========================================');
    // Uncomment the examples you want to run:
    // await exampleInsertCatImage();
    // await exampleGetCatImages();
    // await exampleTestMQTT();
    console.log('\n========================================');
    console.log('   For automated tasks, use:');
    console.log('   npm run scheduler');
    console.log('========================================\n');
}
main().catch(console.error);
// ============================================================
// Export Controller for External Use
// ============================================================
export { catImageController, CatImageController };
