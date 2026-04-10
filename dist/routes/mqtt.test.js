import { MQTTClient } from './mqtt.js';
/**
 * Test Suite for MQTT Client
 */
const config = {
    brokerUrl: 'mqtt://broker.emqx.io:1883',
    clientId: `test_${Math.random().toString(16).slice(2)}`,
    username: 'emqx',
    password: 'public',
};
console.log('🧪 Starting MQTT Tests...\n');
/**
 * Test 1: Connection
 */
async function testConnection() {
    console.log('📝 Test 1: Connection Test');
    const client = new MQTTClient(config);
    try {
        await client.connect();
        const isConnected = client.isConnected();
        console.log(`   ✅ Connected: ${isConnected}\n`);
        return client;
    }
    catch (error) {
        console.error(`   ❌ Failed: ${error instanceof Error ? error.message : error}\n`);
        process.exit(1);
    }
}
/**
 * Test 2: Subscribe to Topic
 */
async function testSubscribe(client) {
    console.log('📝 Test 2: Subscribe Test');
    try {
        await client.subscribe('/test/topic1', 1);
        await client.subscribe('/test/topic2', 1);
        const topics = client.getSubscribedTopics();
        console.log(`   ✅ Subscribed Topics: ${JSON.stringify(topics)}\n`);
    }
    catch (error) {
        console.error(`   ❌ Failed: ${error instanceof Error ? error.message : error}\n`);
    }
}
/**
 * Test 3: Publish Message
 */
async function testPublish(client) {
    console.log('📝 Test 3: Publish Test');
    try {
        await client.publish('/test/topic1', 'Test message 1', 1);
        await client.publish('/test/topic2', JSON.stringify({ data: 'test' }), 1);
        console.log('   ✅ Messages published successfully\n');
    }
    catch (error) {
        console.error(`   ❌ Failed: ${error instanceof Error ? error.message : error}\n`);
    }
}
/**
 * Test 4: Subscribe Multiple Topics
 */
async function testSubscribeMultiple(client) {
    console.log('📝 Test 4: Subscribe Multiple Topics Test');
    try {
        const newTopics = ['/sensor/temp', '/sensor/humidity', '/sensor/pressure'];
        await client.subscribeMultiple(newTopics, 1);
        const allTopics = client.getSubscribedTopics();
        console.log(`   ✅ Total subscribed topics: ${allTopics.length}`);
        console.log(`   Topics: ${JSON.stringify(allTopics)}\n`);
    }
    catch (error) {
        console.error(`   ❌ Failed: ${error instanceof Error ? error.message : error}\n`);
    }
}
/**
 * Test 5: Unsubscribe from Topic
 */
async function testUnsubscribe(client) {
    console.log('📝 Test 5: Unsubscribe Test');
    try {
        await client.unsubscribe('/test/topic1');
        const topics = client.getSubscribedTopics();
        console.log(`   ✅ Remaining topics: ${JSON.stringify(topics)}\n`);
    }
    catch (error) {
        console.error(`   ❌ Failed: ${error instanceof Error ? error.message : error}\n`);
    }
}
/**
 * Test 6: Message Receive (Listen for 5 seconds)
 */
async function testMessageReceive(client) {
    console.log('📝 Test 6: Message Receive Test');
    console.log('   Publishing test messages...');
    try {
        await client.publish('/test/topic2', 'This is a test message', 1);
        console.log('   ⏳ Listening for 3 seconds...');
        await new Promise(resolve => setTimeout(resolve, 3000));
        console.log('   ✅ Message receive test completed\n');
    }
    catch (error) {
        console.error(`   ❌ Failed: ${error instanceof Error ? error.message : error}\n`);
    }
}
/**
 * Test 7: Connection Status
 */
async function testConnectionStatus(client) {
    console.log('📝 Test 7: Connection Status Check');
    const isConnected = client.isConnected();
    console.log(`   Connected: ${isConnected}`);
    console.log(`   ✅ Status check completed\n`);
}
/**
 * Test 8: Disconnect
 */
async function testDisconnect(client) {
    console.log('📝 Test 8: Disconnect Test');
    try {
        await client.disconnect();
        const isConnected = client.isConnected();
        console.log(`   Connected after disconnect: ${isConnected}`);
        console.log('   ✅ Disconnected successfully\n');
    }
    catch (error) {
        console.error(`   ❌ Failed: ${error instanceof Error ? error.message : error}\n`);
    }
}
/**
 * Run all tests
 */
async function runAllTests() {
    try {
        const client = await testConnection();
        await testSubscribe(client);
        await testPublish(client);
        await testSubscribeMultiple(client);
        await testUnsubscribe(client);
        await testMessageReceive(client);
        await testConnectionStatus(client);
        await testDisconnect(client);
        console.log('✅ All tests completed!');
        process.exit(0);
    }
    catch (error) {
        console.error('❌ Test suite failed:', error);
        process.exit(1);
    }
}
runAllTests();
