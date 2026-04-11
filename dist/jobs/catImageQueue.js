import { Queue, Worker, QueueEvents } from 'bullmq';
import Redis from 'ioredis';
import { CatImageController } from '../controllers/CatImageController.js';
// Redis 连接配置
const redisConnection = {
    host: 'localhost',
    port: 6379,
};
// 创建 Redis 客户端（用于监控等）
export const redisClient = new Redis(redisConnection);
// 创建队列
export const catImageQueue = new Queue('cat-image-jobs', { connection: redisConnection });
// 创建队列事件
const queueEvents = new QueueEvents('cat-image-jobs', { connection: redisConnection });
// 初始化 Controller
const catImageController = new CatImageController();
// 处理插入任务
const insertWorker = new Worker('cat-image-jobs', async (job) => {
    if (job.name === 'insert-cat-image') {
        console.log(`\n🔄 [${new Date().toISOString()}] 执行任务: 插入猫咪图片`);
        try {
            await catImageController.insertCatImage();
            console.log(`✅ 插入任务完成`);
        }
        catch (error) {
            console.error('❌ 插入任务失败:', error instanceof Error ? error.message : error);
            throw error;
        }
    }
    else if (job.name === 'mqtt-test') {
        console.log(`\n🔄 [${new Date().toISOString()}] 执行任务: MQTT 发布与订阅测试`);
        try {
            await catImageController.testMQTT();
            console.log(`✅ MQTT 测试完成`);
        }
        catch (error) {
            console.error('❌ MQTT 测试失败:', error instanceof Error ? error.message : error);
            throw error;
        }
    }
}, { connection: redisConnection });
// 监听队列事件
queueEvents.on('completed', (args) => {
    console.log(`\n✨ 任务完成: ${args.jobId}`);
});
queueEvents.on('failed', (args) => {
    console.log(`\n⚠️  任务失败: ${args.jobId} - ${args.failedReason}`);
});
// 启动定时任务
export async function startScheduledJobs() {
    try {
        console.log('✅ Redis 连接成功');
        // 清空现有任务（可选）
        await catImageQueue.clean(0, 100);
        console.log('🧹 已清空旧任务');
        // 添加重复任务
        // insertCatImage: 每30秒执行一次
        await catImageQueue.add('insert-cat-image', { timestamp: new Date().toISOString() }, {
            repeat: {
                every: 30 * 1000, // 30秒
            },
            jobId: 'insert-cat-image-recurring',
            removeOnComplete: true,
            removeOnFail: false,
        });
        console.log('📅 已添加定时任务: insertCatImage (每30秒执行)');
        // testMQTT: 每5分钟执行一次
        await catImageQueue.add('mqtt-test', { timestamp: new Date().toISOString() }, {
            repeat: {
                every: 5 * 60 * 1000, // 5分钟
            },
            jobId: 'mqtt-test-recurring',
            removeOnComplete: true,
            removeOnFail: false,
        });
        console.log('📅 已添加定时任务: testMQTT (每5分钟执行)');
        console.log('\n🚀 定时任务已启动！');
        console.log('   - insertCatImage: 每30秒执行一次');
        console.log('   - testMQTT: 每5分钟执行一次\n');
    }
    catch (error) {
        console.error('❌ 启动定时任务失败:', error instanceof Error ? error.message : error);
        throw error;
    }
}
// 停止所有定时任务
export async function stopScheduledJobs() {
    try {
        // 删除重复任务
        const insertJob = await catImageQueue.getJob('insert-cat-image-recurring');
        if (insertJob) {
            await insertJob.remove();
        }
        const mqttJob = await catImageQueue.getJob('mqtt-test-recurring');
        if (mqttJob) {
            await mqttJob.remove();
        }
        // 关闭 worker 和队列事件
        await insertWorker.close();
        await queueEvents.close();
        // 断开 Redis 连接
        await redisClient.quit();
        console.log('✅ 定时任务已停止');
    }
    catch (error) {
        console.error('❌ 停止定时任务失败:', error instanceof Error ? error.message : error);
        throw error;
    }
}
