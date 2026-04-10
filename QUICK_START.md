# 🚀 快速开始指南

## 第 1 步：启动 Redis

### Windows (使用 Docker)

```bash
# 启动 Redis 容器
docker run -d -p 6379:6379 --name redis-job-queue redis:latest

# 验证 Redis 是否运行
docker ps | find "redis"
```

### macOS

```bash
# 使用 Homebrew
brew install redis
redis-server
```

### Linux (Ubuntu/Debian)

```bash
sudo apt-get update
sudo apt-get install redis-server
sudo service redis-server start
```

## 第 2 步：启动定时任务系统

```bash
npm run scheduler
```

你会看到类似这样的输出：

```
🚀 启动 MQTT 和数据库自动化任务系统...

✅ Redis 连接成功
🧹 已清空旧任务
📅 已添加定时任务: insertCatImage (每30秒执行)
📅 已添加定时任务: testMQTT (每5分钟执行)

🚀 定时任务已启动！
   - insertCatImage: 每30秒执行一次
   - testMQTT: 每5分钟执行一次
```

## 第 3 步：监控任务执行

等待 30 秒后，会看到：

```
🔄 [2026-04-10T08:30:00.123Z] 执行任务: 插入猫咪图片
📋 All cool cats! ：
┌─────────┬────────────────────┬──────────────────────────────────────────────────────┬──────────────────────────┬───────────────────────────────────────────────────────────┬──────────────┐
│ (index) │ id                 │ tags                                                 │ created_at               │ url                                                       │ mimetype     │
├─────────┼────────────────────┼──────────────────────────────────────────────────────┼──────────────────────────┼───────────────────────────────────────────────────────────┼──────────────┤
│ 0       │ '9Va1d5ggxHrHwEHs' │ [ 'cats', 'sunglasses', 'radical', ... 1 more item ] │ 2026-04-10T06:02:48.653Z │ 'https://cataas.com/cat/9Va1d5ggxHrHwEHs?position=center' │ 'image/png'  │
└─────────┴────────────────────┴──────────────────────────────────────────────────────┴──────────────────────────┴───────────────────────────────────────────────────────────┴──────────────┘
✅ 新增成功：{ id: '...', tags: [...], ... }
✅ 插入任务完成
✨ 任务完成: insert-cat-image-recurring
```

每 5 分钟会看到：

```
🔄 [2026-04-10T08:35:00.456Z] 执行任务: MQTT 发布与订阅测试
✅ 已連接 MQTT Broker
✅ 已訂閱主題: /Galeedondon/mqtt/cat/cool (QoS: 1)
📤 Publishing data to MQTT...
✅ 已發佈訊息到 /Galeedondon/mqtt/cat/cool
✅ 收到訊息！
📍 Topic: /Galeedondon/mqtt/cat/cool
📦 Message Content:
💾 正在新增數據到數據庫...
✅ 已新增到 subCatImage: 9Va1d5ggxHrHwEHs
✅ MQTT 测试完成
✨ 任务完成: mqtt-test-recurring
```

## 第 4 步：停止定时任务

按 `Ctrl + C` 停止：

```
^C
📛 收到关闭信号，正在停止任务...
✅ 定时任务已停止
```

## ⚠️ 常见问题

### Q: 启动时报错 "connect ECONNREFUSED 127.0.0.1:6379"

**A:** Redis 没有运行，请先启动 Redis：

```bash
# 使用 Docker
docker run -d -p 6379:6379 redis:latest

# 或检查现有 Redis 容器
docker ps | grep redis
```

### Q: 任务没有自动执行

**A:** 
1. 确保 Redis 服务正在运行
2. 检查数据库连接是否正常
3. 查看是否有错误消息

### Q: 我想改变任务频率

**A:** 编辑 `src/jobs/catImageQueue.ts` 中的 `repeat.every` 值：

```typescript
// 改为 1 分钟（60000 毫秒）
repeat: {
  every: 60 * 1000,
}

// 改为 10 分钟（600000 毫秒）
repeat: {
  every: 10 * 60 * 1000,
}
```

然后重启任务系统。

### Q: 我想查看任务执行历史

**A:** Redis 中保存了所有任务历史。可以使用 Redis 客户端查看：

```bash
# 使用 redis-cli
redis-cli

# 查看所有键
KEYS *

# 查看特定队列的信息
LRANGE bull:cat-image-jobs:log 0 -1
```

## 📚 更多信息

详见 `SCHEDULER_README.md`
