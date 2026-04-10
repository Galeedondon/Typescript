# 🚀 MQTT 和数据库自动化任务系统

这个系统使用 **BullMQ** 和 **Redis** 来自动执行定时任务。

## 📋 任务说明

| 任务名称 | 频率 | 说明 |
|---------|------|------|
| insertCatImage | 每30秒 | 从 cataas API 获取猫咪图片，存入 PostgreSQL 数据库 |
| testMQTT | 每5分钟 | 发布和订阅 MQTT 消息，并将接收到的数据存入 `subCatImage` 表 |

## 🔧 前置要求

1. **Redis 服务器** - 需要本地运行 Redis（默认端口 6379）
   - Windows: 使用 WSL2 或 Docker 运行 Redis
   - macOS: `brew install redis` 或 Docker
   - Linux: `apt-get install redis-server` 或 Docker

2. **PostgreSQL 数据库** - 已配置的数据库

3. **MQTT Broker** - 已使用 emqx.io 公共服务器

## 📦 安装

```bash
# 安装依赖
npm install

# 依赖已包含
# - bullmq: Redis-backed 任务队列
# - redis: Redis 客户端
```

## ▶️ 启动方式

### 方式 1: 直接运行（推荐用于开发）

```bash
npm run scheduler
```

### 方式 2: 监视模式（文件修改时自动重启）

```bash
npm run scheduler:watch
```

### 方式 3: 编译后运行

```bash
npm run build
node dist/scheduler.js
```

## 🐳 使用 Docker 快速启动 Redis

如果没有本地 Redis，可以使用 Docker：

```bash
# 启动 Redis 容器
docker run -d -p 6379:6379 --name redis-server redis:latest

# 停止 Redis 容器
docker stop redis-server

# 重启 Redis 容器
docker start redis-server
```

## 📊 监控任务

系统启动后，你会看到类似这样的输出：

```
✅ Redis 连接成功
🧹 已清空旧任务
📅 已添加定时任务: insertCatImage (每30秒执行)
📅 已添加定时任务: testMQTT (每5分钟执行)

🚀 定时任务已启动！
   - insertCatImage: 每30秒执行一次
   - testMQTT: 每5分钟执行一次
```

每个任务执行时，会显示：

```
🔄 [2026-04-10T08:20:30.123Z] 执行任务: 插入猫咪图片
✅ 新增成功：{ id: '...', tags: [...], ... }
✅ 插入任务完成
✨ 任务完成: insert-cat-image-recurring
```

## ⚠️ 故障排查

### Redis 连接失败

```
❌ 启动定时任务失败: connect ECONNREFUSED 127.0.0.1:6379
```

**解决方案：** 确保 Redis 服务器正在运行

```bash
# 检查 Redis 是否运行
redis-cli ping

# 如果返回 PONG，说明 Redis 正常运行
```

### 任务没有执行

1. 检查 Redis 连接状态
2. 查看控制台是否有错误消息
3. 确保数据库连接正常

### 停止定时任务

按 `Ctrl+C` 即可优雅关闭：

```
📛 收到关闭信号，正在停止任务...
✅ 定时任务已停止
```

## 🔄 修改任务频率

编辑 `src/jobs/catImageQueue.ts` 文件，修改以下部分：

```typescript
// 修改 insertCatImage 的频率
await catImageQueue.add(
  'insert-cat-image',
  { timestamp: new Date().toISOString() },
  {
    repeat: {
      every: 30 * 1000, // 改为你需要的毫秒数
    },
    // ...
  }
);

// 修改 testMQTT 的频率
await catImageQueue.add(
  'mqtt-test',
  { timestamp: new Date().toISOString() },
  {
    repeat: {
      every: 5 * 60 * 1000, // 改为你需要的毫秒数
    },
    // ...
  }
);
```

常见的时间单位：
- 30 秒：`30 * 1000`
- 1 分钟：`60 * 1000`
- 5 分钟：`5 * 60 * 1000`
- 1 小时：`60 * 60 * 1000`

## 📝 日志查看

所有任务执行情况都会在控制台输出，可以重定向到文件：

```bash
npm run scheduler > scheduler.log 2>&1
```

## 🛑 添加新任务

在 `src/jobs/catImageQueue.ts` 中的 `Worker` 处理函数里添加新的条件分支：

```typescript
const insertWorker = new Worker('cat-image-jobs', async (job) => {
  if (job.name === 'my-new-task') {
    console.log(`🔄 执行新任务`);
    // 你的任务代码
  }
}, { connection: redisConnection });
```

然后在 `startScheduledJobs()` 函数中添加新的重复任务：

```typescript
await catImageQueue.add(
  'my-new-task',
  { timestamp: new Date().toISOString() },
  {
    repeat: {
      every: 30 * 1000, // 自定义频率
    },
    jobId: 'my-new-task-recurring',
    removeOnComplete: true,
    removeOnFail: false,
  }
);
```

## 📚 更多信息

- [BullMQ 文档](https://docs.bullmq.io/)
- [Redis 文档](https://redis.io/docs/)
