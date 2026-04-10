import mqtt from 'mqtt';
class MQTTClient {
    client = null;
    config;
    subscribedTopics = new Set();
    messageHandlers = [];
    constructor(config) {
        this.config = config;
    }
    /**
     * Connect to MQTT Broker
     */
    connect() {
        return new Promise((resolve, reject) => {
            try {
                this.client = mqtt.connect(this.config.brokerUrl, {
                    clientId: this.config.clientId,
                    username: this.config.username,
                    password: this.config.password,
                    clean: true,
                    reconnectPeriod: 1000,
                    connectTimeout: 30 * 1000,
                });
                this.client.on('connect', () => {
                    console.log('✅ 已連接 MQTT Broker');
                    resolve();
                });
                this.client.on('error', (err) => {
                    console.error('❌ 連接錯誤：', err.message);
                    reject(err);
                });
                this.client.on('disconnect', () => {
                    console.log('⚠️ 已斷開 MQTT Broker');
                });
                this.client.on('message', (topic, message) => {
                    const messageStr = message.toString();
                    console.log(`📨 收到訊息 - 主題: ${topic}, 內容: ${messageStr}`);
                    this.messageHandlers.forEach(handler => handler(topic, messageStr));
                });
            }
            catch (error) {
                reject(error);
            }
        });
    }
    /**
     * Publish message to a topic
     */
    publish(topic, message, qos = 1) {
        return new Promise((resolve, reject) => {
            if (!this.client || !this.client.connected) {
                reject(new Error('MQTT client not connected'));
                return;
            }
            this.client.publish(topic, message, { qos }, (err) => {
                if (err) {
                    console.error(`❌ 發佈失敗 - 主題: ${topic}, 錯誤: ${err.message}`);
                    reject(err);
                }
                else {
                    console.log(`✅ 已發佈訊息到 ${topic}`);
                    console.log(`   訊息內容: ${message}`);
                    resolve();
                }
            });
        });
    }
    /**
     * Subscribe to a topic
     */
    subscribe(topic, qos = 1) {
        return new Promise((resolve, reject) => {
            if (!this.client || !this.client.connected) {
                reject(new Error('MQTT client not connected'));
                return;
            }
            this.client.subscribe(topic, { qos }, (err) => {
                if (err) {
                    console.error(`❌ 訂閱失敗 - 主題: ${topic}, 錯誤: ${err.message}`);
                    reject(err);
                }
                else {
                    this.subscribedTopics.add(topic);
                    console.log(`✅ 已訂閱主題: ${topic} (QoS: ${qos})`);
                    resolve();
                }
            });
            this.client.on('message', (topic, message) => {
                console.log(`\n收到訊息！`);
                console.log('Topic:', topic);
                console.log('內容:', message.toString());
            });
        });
    }
    /**
     * Subscribe to multiple topics
     */
    subscribeMultiple(topics, qos = 1) {
        return new Promise((resolve, reject) => {
            if (!this.client || !this.client.connected) {
                reject(new Error('MQTT client not connected'));
                return;
            }
            this.client.subscribe(topics, { qos }, (err) => {
                if (err) {
                    console.error(`❌ 訂閱失敗: ${err.message}`);
                    reject(err);
                }
                else {
                    topics.forEach(topic => this.subscribedTopics.add(topic));
                    console.log(`✅ 已訂閱 ${topics.length} 個主題`);
                    resolve();
                }
            });
        });
    }
    /**
     * Unsubscribe from a topic
     */
    unsubscribe(topic) {
        return new Promise((resolve, reject) => {
            if (!this.client) {
                reject(new Error('MQTT client not initialized'));
                return;
            }
            this.client.unsubscribe(topic, (err) => {
                if (err) {
                    console.error(`❌ 取消訂閱失敗 - 主題: ${topic}`);
                    reject(err);
                }
                else {
                    this.subscribedTopics.delete(topic);
                    console.log(`✅ 已取消訂閱主題: ${topic}`);
                    resolve();
                }
            });
        });
    }
    /**
     * Register a message event handler
     */
    on(event, callback) {
        if (event === 'message') {
            this.messageHandlers.push(callback);
        }
    }
    /**
     * Get list of subscribed topics
     */
    getSubscribedTopics() {
        return Array.from(this.subscribedTopics);
    }
    /**
     * Check if client is connected
     */
    isConnected() {
        return this.client ? this.client.connected : false;
    }
    /**
     * Disconnect from MQTT Broker
     */
    disconnect() {
        return new Promise((resolve) => {
            if (this.client) {
                this.client.end(false, () => {
                    console.log('👋 已斷開 MQTT Broker 連接');
                    resolve();
                });
            }
            else {
                resolve();
            }
        });
    }
}
/**
 * Example usage
 */
async function main() {
    const mqttConfig = {
        brokerUrl: 'mqtt://broker.emqx.io:1883',
        clientId: `node_${Math.random().toString(16).slice(2)}`,
        username: 'emqx',
        password: 'public',
    };
    const mqttClient = new MQTTClient(mqttConfig);
    try {
        // Connect to broker
        await mqttClient.connect();
        await new Promise(resolve => setTimeout(resolve, 1000));
        // Subscribe to topics
        await mqttClient.subscribe('/Galeedondon/mqtt/cat/cool', 1);
        await mqttClient.subscribe('/nodejs/mqtt/sensor', 1);
        console.log('\n已訂閱的主題：', mqttClient.getSubscribedTopics());
        // Wait a bit before publishing
        await new Promise(resolve => setTimeout(resolve, 1000));
        // Publish messages
        await mqttClient.publish('/nodejs/mqtt/demo', 'Hello from Node.js! 目前溫度：28.5°C', 1);
        await mqttClient.publish('/nodejs/mqtt/sensor', JSON.stringify({ temp: 28.5, humidity: 65 }), 1);
        // Keep connection alive for 10 seconds to receive messages
        await new Promise(resolve => setTimeout(resolve, 10000));
        // Unsubscribe from one topic
        await mqttClient.unsubscribe('/nodejs/mqtt/sensor');
        // Disconnect
        await mqttClient.disconnect();
    }
    catch (error) {
        console.error('❌ 錯誤：', error instanceof Error ? error.message : error);
        await mqttClient.disconnect();
        process.exit(1);
    }
}
// Export for use in other modules
export { MQTTClient };
// Run example if this file is executed directly
// main().catch(console.error);
