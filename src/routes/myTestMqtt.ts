import { PrismaClient } from '../generated/prisma/index.js';

import { MQTTClient } from './mqtt.js';
import type { MQTTConfig } from '../types.js';

const prisma = new PrismaClient({});

/**
 * insert CatImage Data from cataas.api in PG DB
 */
export async function insertCatImage() {
    try {
        // go to cat.api get res
        const res = await fetch('https://cataas.com/cat?json=true');
        /** @type {CataasTopic} */
        const cat = await res.json();

        const newCatData = await prisma.catImage.create({
            data: {
                id: cat.id,
                tags: cat.tags,
                created_at: new Date().toISOString(),
                url: cat.url,
                mimetype: cat.mimetype
            },
        });
        console.log('✅ 新增成功：', newCatData);

    } catch (error: any) {
        console.error('❌ 發生錯誤：', error.message);
    }
}

/**
 * Insert received cat data from MQTT subscription
 */
async function subCatImage(catImagesData: any) {
    try {
        // Handle both array and single object
        const dataArray = Array.isArray(catImagesData) ? catImagesData : [catImagesData];
        
        for (const cat of dataArray) {
            if (!cat.id || !cat.url) {
                console.warn(`⚠️  跳過無效數據: 缺少必要字段`);
                continue;
            }

            try {
                const newCatData = await prisma.subCatImage.create({
                    data: {
                        id: cat.id,
                        tags: cat.tags || [],
                        created_at: cat.created_at || new Date().toISOString(),
                        url: cat.url,
                        mimetype: cat.mimetype || 'image/unknown'
                    },
                });
                console.log(`✅ 已新增到 subCatImage: ${cat.id}`);
            } catch (error: any) {
                if (error.code === 'P2002') {
                    console.log(`ℹ️  ${cat.id} 已存在於數據庫`);
                } else {
                    console.error(`❌ 新增失敗 (${cat.id}): ${error.message}`);
                }
            }
        }

    } catch (error: any) {
        console.error('❌ 處理數據錯誤：', error.message);
    }
}

/**
 * getCatImage Data from PG DB (without disconnect)
 */
async function getCatImageByCategory(category: string) {
    try {
        const catImages = await prisma.catImage.findMany({
            where: {
                tags: {
                    has: category
                }
            },
            orderBy: { created_at: 'desc' },
        });
        console.log(`\n📋 All ${category} cats! ：`);
        console.table(catImages);
        return catImages;
    } catch (error: any) {
        console.error('❌ 查詢錯誤：', error.message);
        return [];
    }
}

export async function testMQTT() {
    const mqttConfig: MQTTConfig = {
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
                await subCatImage(data);
                console.log('✅ 數據庫操作完成\n');
            } catch (error) {
                console.error('❌ 處理訊息時出錯:', error instanceof Error ? error.message : error);
            }
        });
        
        // Publish data AFTER subscribing
        const category = "cool";
        const catImages = await getCatImageByCategory(category);
        console.log('📤 Publishing data to MQTT...\n');
        await mqttClient.publish(`/Galeedondon/mqtt/cat/${category}`, JSON.stringify(catImages), 1);
        
        // Wait 10 seconds to receive published message
        console.log('⏱️  Waiting for subscription response (10 seconds)...');
        await new Promise(resolve => setTimeout(resolve, 10000));
        
        if (!messageReceived) {
            console.log('\n⚠️  No messages received during the wait period.');
        }
        
        await mqttClient.disconnect();
    } catch (error) {
        console.error('❌ 錯誤:', error instanceof Error ? error.message : error);
        await mqttClient.disconnect();
    } finally {
        // Disconnect Prisma at the end
        await prisma.$disconnect();
        console.log('\n👋 Prisma 連線已關閉');
    }
}

testMQTT();