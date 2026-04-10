# MQTT Testing Guide

## 📋 Testing Options

You have several ways to test your mqtt.ts file:

---

## **Option 1: Run the Example Script** ✅ (Easiest)
```bash
npx tsx src/routes/mqtt.ts
```

**What it does:**
- Connects to MQTT broker
- Subscribes to 2 topics
- Publishes 2 messages
- Receives the published messages
- Unsubscribes and disconnects

**Output:** Shows real-time connection, publish, and receive events

---

## **Option 2: Run the Test Suite** ✅ (Comprehensive)
```bash
npx tsx src/routes/mqtt.test.ts
```

**What it tests:**
1. ✅ Connection to broker
2. ✅ Subscribe to single topic
3. ✅ Publish messages
4. ✅ Subscribe to multiple topics
5. ✅ Unsubscribe from topic
6. ✅ Message receiving
7. ✅ Connection status check
8. ✅ Disconnect

**Output:** Shows pass/fail for each test with detailed results

---

## **Option 3: Use via Express API** (Recommended for production)

### Step 1: Create a Main Server File
```typescript
// src/index.ts
import express from 'express';
import { mqttRouter, initMQTT } from './routes/mqtt-api.js';

const app = express();
app.use(express.json());

// Initialize MQTT on startup
await initMQTT();

// Use MQTT API routes
app.use('/', mqttRouter);

app.listen(3000, () => {
  console.log('🚀 Server running on http://localhost:3000');
});
```

### Step 2: Start the Server
```bash
npm run dev
```

### Step 3: Test with cURL or Postman

#### Get Status
```bash
curl http://localhost:3000/mqtt/status
```

#### Publish Message
```bash
curl -X POST http://localhost:3000/mqtt/publish \
  -H "Content-Type: application/json" \
  -d '{
    "topic": "/test/topic",
    "message": "Hello World!",
    "qos": 1
  }'
```

#### Subscribe to Topic
```bash
curl -X POST http://localhost:3000/mqtt/subscribe \
  -H "Content-Type: application/json" \
  -d '{
    "topic": "/sensor/temp",
    "qos": 1
  }'
```

#### Subscribe to Multiple Topics
```bash
curl -X POST http://localhost:3000/mqtt/subscribe-multiple \
  -H "Content-Type: application/json" \
  -d '{
    "topics": ["/sensor/temp", "/sensor/humidity", "/sensor/pressure"],
    "qos": 1
  }'
```

#### Get All Subscribed Topics
```bash
curl http://localhost:3000/mqtt/topics
```

#### Unsubscribe from Topic
```bash
curl -X POST http://localhost:3000/mqtt/unsubscribe \
  -H "Content-Type: application/json" \
  -d '{
    "topic": "/sensor/temp"
  }'
```

---

## **Option 4: Use Postman**

1. Download [Postman](https://www.postman.com/downloads/)
2. Create requests with these endpoints:
   - `GET /mqtt/status`
   - `POST /mqtt/publish`
   - `POST /mqtt/subscribe`
   - `POST /mqtt/subscribe-multiple`
   - `GET /mqtt/topics`
   - `POST /mqtt/unsubscribe`

---

## **Option 5: Use MQTT Test Client (GUI)**

### MQTT Explorer (Recommended)
1. Download [MQTT Explorer](http://mqtt-explorer.com/)
2. Connect to `mqtt://broker.emqx.io:1883`
3. Subscribe to topics and publish messages visually

---

## **📊 Expected Results**

When everything works correctly, you should see:

### Publishing:
```
✅ 已發佈訊息到 /test/topic
   訊息內容: Hello from API!
```

### Subscribing:
```
✅ 已訂閱主題: /sensor/temp (QoS: 1)
```

### Receiving:
```
📨 收到訊息 - 主題: /test/topic, 內容: Hello from API!
```

---

## **🔧 Troubleshooting**

### Connection Fails
- Check if broker.emqx.io is accessible
- Verify your internet connection
- Try a local MQTT broker instead

### Messages Not Received
- Check if you're subscribed before publishing
- Use QoS level 1 for reliability
- Check topic name for typos

### API Returns 500 Error
- Make sure server is running on port 3000
- Check if MQTT client is initialized
- Review error message for details

---

## **💡 Tips**

- **QoS Levels:**
  - 0: Fire and forget (fastest)
  - 1: At least once (most reliable)
  - 2: Exactly once (slowest)

- **Topic Naming:**
  - Use `/` for hierarchy: `/home/living-room/temp`
  - Use `+` for single-level wildcard: `/home/+/temp`
  - Use `#` for multi-level wildcard: `/home/#`

- **For Development:**
  - Use QoS 1 for testing
  - Use broker.emqx.io (free, public broker)
  - Subscribe before publishing if testing the same client

---

## **📚 Files Created**

- `src/routes/mqtt.ts` - Main MQTT client class
- `src/routes/mqtt.test.ts` - Comprehensive test suite
- `src/routes/mqtt-api.ts` - Express API integration
- `test-mqtt-api.ps1` - PowerShell test script

Choose the testing option that best fits your needs! 🎯
