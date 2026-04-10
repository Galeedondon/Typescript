import { startScheduledJobs, stopScheduledJobs } from './jobs/catImageQueue.js';
// 启动定时任务
async function main() {
    try {
        console.log('🚀 启动 MQTT 和数据库自动化任务系统...\n');
        await startScheduledJobs();
        // 优雅关闭处理
        process.on('SIGINT', async () => {
            console.log('\n\n📛 收到关闭信号，正在停止任务...');
            await stopScheduledJobs();
            process.exit(0);
        });
        process.on('SIGTERM', async () => {
            console.log('\n\n📛 收到终止信号，正在停止任务...');
            await stopScheduledJobs();
            process.exit(0);
        });
    }
    catch (error) {
        console.error('❌ 启动失败:', error);
        process.exit(1);
    }
}
main();
