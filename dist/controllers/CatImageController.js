import { CatImageService } from '../services/CatImageService.js';
import { MQTTClient } from '../routes/mqtt.js';
export class CatImageController {
    service;
    constructor() {
        this.service = new CatImageService();
    }
    /**
     * 从 API 插入猫咪图片
     */
    async insertCatImage() {
        try {
            await this.service.insertCatImageFromAPI();
        }
        catch (error) {
            console.error('❌ insertCatImage 失败:', error instanceof Error ? error.message : error);
            throw error;
        }
    }
    /**
     * 获取指定分类的猫咪图片
     */
    async getCatImageByCategory(category) {
        try {
            const catImages = await this.service.getCatImageByCategory(category);
            return catImages;
        }
        catch (error) {
            console.error('❌ getCatImageByCategory 失败:', error instanceof Error ? error.message : error);
            throw error;
        }
    }
    /**
     * 执行 MQTT 发布和订阅测试
     */
    async testMQTT() {
        const mqttConfig = {
            brokerUrl: 'mqtt://broker.emqx.io:1883',
            clientId: `mqttx_${Math.random().toString(16).slice(2)}`,
            username: 'emqx',
            password: 'public',
        };
        const mqttClient = new MQTTClient(mqttConfig);
        try {
            await mqttClient.connect();
            await new Promise(resolve => setTimeout(resolve, 1000));
            const topic = '/Galeedondon/mqtt/cat/cool';
            // Subscribe FIRST
            await mqttClient.subscribe(topic, 1);
            console.log(`\n⏳ Subscribed to: ${topic}`);
            console.log('⏱️  Listening for messages (waiting for publisher)...\n');
            // Register message handler
            let messageReceived = false;
            mqttClient.on('message', async (receivedTopic, message) => {
                messageReceived = true;
                console.log(`\n✅ 收到訊息！`);
                console.log(`📍 Topic: ${receivedTopic}`);
                console.log(`📦 Message Content:`);
                try {
                    const data = JSON.parse(message);
                    console.table(data);
                    // Insert received data to database
                    console.log('\n💾 正在新增數據到數據庫...');
                    await this.service.insertSubCatImages(data);
                    console.log('✅ 數據庫操作完成\n');
                }
                catch (error) {
                    console.error('❌ 處理訊息時出錯:', error instanceof Error ? error.message : error);
                }
            });
            // Publish data AFTER subscribing
            const category = 'cool';
            const catImages = await this.service.getCatImageByCategory(category);
            console.log('📤 Publishing data to MQTT...\n');
            await mqttClient.publish(`/Galeedondon/mqtt/cat/${category}`, JSON.stringify(catImages), 1);
            // Wait 10 seconds to receive published message
            console.log('⏱️  Waiting for subscription response (10 seconds)...');
            await new Promise(resolve => setTimeout(resolve, 10000));
            if (!messageReceived) {
                console.log('\n⚠️  No messages received during the wait period.');
            }
            await mqttClient.disconnect();
        }
        catch (error) {
            console.error('❌ 錯誤:', error instanceof Error ? error.message : error);
            await mqttClient.disconnect();
            throw error;
        }
        finally {
            // Disconnect Prisma at the end
            await this.service.disconnect();
        }
    }
    /**
     * 获取所有订阅的猫咪图片
     */
    async getAllSubCatImages() {
        try {
            const catImages = await this.service.getAllSubCatImages();
            return catImages;
        }
        catch (error) {
            console.error('❌ getAllSubCatImages 失败:', error instanceof Error ? error.message : error);
            throw error;
        }
    }
}
