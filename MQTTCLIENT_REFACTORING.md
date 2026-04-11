# MQTTClient Refactoring - Async Methods & Client Folder

## Overview

MQTTClient 已經重構為：
1. 所有方法改為 async 模式 (方法名稱後綴 `Async`)
2. 從 `src/routes/mqtt.ts` 移動到 `src/clients/MQTTClient.ts`
3. 清楚標識為專案客户端元件，而非業務主體

## 方法命名改變

### 之前 (❌ 舊方法名)
```typescript
await mqttClient.connect()           // Promise-based
await mqttClient.publish(...)        // Promise-based
await mqttClient.subscribe(...)      // Promise-based
await mqttClient.disconnect()        // Promise-based
mqttClient.isConnected()             // Sync getter
```

### 之後 (✅ 新 Async 方法名)
```typescript
await mqttClient.connectAsync()      // Clearly async
await mqttClient.publishAsync(...)   // Clearly async
await mqttClient.subscribeAsync(...) // Clearly async
await mqttClient.subscribeMultipleAsync(...) // Clearly async
await mqttClient.unsubscribeAsync(...) // Clearly async
await mqttClient.disconnectAsync()   // Clearly async
mqttClient.getIsConnected()          // Getter method
```

## 方法對應表

| 舊方法名 | 新方法名 | 用途 |
|---------|---------|------|
| `connect()` | `connectAsync()` | 連接到 MQTT Broker |
| `publish()` | `publishAsync()` | 發佈訊息到主題 |
| `subscribe()` | `subscribeAsync()` | 訂閱單一主題 |
| `subscribeMultiple()` | `subscribeMultipleAsync()` | 訂閱多個主題 |
| `unsubscribe()` | `unsubscribeAsync()` | 取消訂閱主題 |
| `disconnect()` | `disconnectAsync()` | 斷開連接 |
| `on()` | `onMessage()` | 註冊訊息處理器 |
| `isConnected()` | `getIsConnected()` | 檢查連接狀態 |

## 目錄結構改變

### 之前
```
src/
  ├── routes/
  │   └── mqtt.ts              ❌ 在 routes 目錄
  ├── routes/
  │   └── mqtt-api.ts
  └── ...
```

### 之後
```
src/
  ├── clients/
  │   └── MQTTClient.ts        ✅ 客户端元件目錄
  ├── routes/
  │   ├── mqtt.ts              ✅ 兼容層 (向後兼容)
  │   ├── mqtt-api.ts          ✅ 更新為新方法
  │   └── mqtt.test.ts         ✅ 更新為新方法
  ├── config/
  │   └── mqttConfig.ts        ✅ 更新導入路徑
  ├── controllers/
  │   └── CatImageController.ts ✅ 更新方法調用
  └── ...
```

## 優勢

### 1. 清楚的命名約定
- 方法後綴 `Async` 明確表示是非同步操作
- 易於區分同步和非同步方法

### 2. 目錄組織改進
- `clients/` 目錄清楚表示這是客户端元件
- 易於識別專案外部依賴
- 與核心業務邏輯分離

### 3. 向後兼容
- `src/routes/mqtt.ts` 保留為兼容層
- 舊的導入路徑仍然有效
- 便於遷移

### 4. 更好的程式碼可讀性
```typescript
// 新方式 - 清楚表示非同步操作
const client = createMQTTClient();
await client.connectAsync();
await client.subscribeAsync('/topic');
await client.publishAsync('/topic', 'message');

// 與同步方法區別明確
const isConnected = client.getIsConnected();  // Getter
const topics = client.getSubscribedTopics();  // Getter
```

## 使用示例

### 控制層 (CatImageController)
```typescript
import { createMQTTClient } from '../config/mqttConfig.js';

async testMQTT() {
  const mqttClient = createMQTTClient();
  
  try {
    // 連接 - 使用 connectAsync
    await mqttClient.connectAsync();
    
    // 訂閱 - 使用 subscribeAsync
    await mqttClient.subscribeAsync('/topic', 1);
    
    // 註冊訊息處理器
    mqttClient.onMessage((topic, message) => {
      console.log(`Received: ${topic} = ${message}`);
    });
    
    // 發佈 - 使用 publishAsync
    await mqttClient.publishAsync('/topic', 'data', 1);
    
    // 斷開 - 使用 disconnectAsync
    await mqttClient.disconnectAsync();
  } catch (error) {
    console.error(error);
  }
}
```

### API 路由 (mqtt-api.ts)
```typescript
import { MQTTClient } from '../clients/MQTTClient.js';

router.post('/mqtt/publish', async (req, res) => {
  const { topic, message, qos } = req.body;
  
  try {
    // 使用新方法名
    await mqttClient.publishAsync(topic, message, qos);
    
    // 檢查連接狀態 - 使用 getter
    if (!mqttClient.getIsConnected()) {
      return res.status(500).json({ error: 'disconnected' });
    }
    
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
```

## 更新的檔案

| 檔案 | 變更 |
|-----|------|
| `src/clients/MQTTClient.ts` | ✅ 新建 - async 方法實現 |
| `src/routes/mqtt.ts` | ✅ 更新 - 兼容層 (re-export) |
| `src/routes/mqtt-api.ts` | ✅ 更新 - 使用新方法名 |
| `src/routes/mqtt.test.ts` | ✅ 更新 - 使用新方法名 |
| `src/config/mqttConfig.ts` | ✅ 更新 - 導入新位置 |
| `src/controllers/CatImageController.ts` | ✅ 更新 - 使用新方法名 |

## 驗證結果

```
✅ TypeScript 編譯: 通過
✅ 架構驗證: 通過 (三層架構完整保留)
✅ 方法名統一: 所有 async 方法已更新
✅ 目錄組織: clients 資料夾已建立
```

## 遷移指南

如果您有其他使用 MQTTClient 的地方，請按照以下步驟更新：

### 1. 更新導入
```typescript
// ❌ 舊方式
import { MQTTClient } from '../routes/mqtt.js';

// ✅ 新方式 (推薦)
import { MQTTClient } from '../clients/MQTTClient.js';

// ✅ 也可以通過兼容層 (向後兼容)
import { MQTTClient } from '../routes/mqtt.js';
```

### 2. 更新方法調用
```typescript
// ❌ 舊方式
await client.connect();
await client.subscribe(topic);
await client.publish(topic, msg);
const connected = client.isConnected();

// ✅ 新方式
await client.connectAsync();
await client.subscribeAsync(topic);
await client.publishAsync(topic, msg);
const connected = client.getIsConnected();
```

### 3. 更新事件監聽
```typescript
// ❌ 舊方式
client.on('message', (topic, msg) => { ... });

// ✅ 新方式
client.onMessage((topic, msg) => { ... });
```

## 設計原則

### 為什麼使用 `Async` 後綴？
- **顯式性**: 明確表示方法是非同步的
- **一致性**: 所有非同步操作使用統一命名
- **可讀性**: 代碼意圖清晰

### 為什麼使用 `clients/` 目錄？
- **語義清晰**: 表示這是客户端元件
- **組織清晰**: 與業務邏輯 (controller/service/repository) 分離
- **可維護性**: 易於識別外部依賴

### 為什麼使用 `getIsConnected()` 而非 `isConnected()`？
- **一致性**: 遵循 getter 命名慣例
- **可讀性**: 清楚表示是方法而非屬性
- **Java 風格**: 與大多數框架一致

## 向後兼容

舊的導入仍然有效，感謝兼容層：

```typescript
// 仍然可用
import { MQTTClient } from '../routes/mqtt.js';

// 但建議更新為
import { MQTTClient } from '../clients/MQTTClient.js';
```

## 總結

✅ **完成的改進:**
1. ✅ 所有方法改為 async 風格 (方法名後綴 `Async`)
2. ✅ 移動到 `src/clients/MQTTClient.ts`
3. ✅ 更新所有使用位置
4. ✅ 保留向後兼容層
5. ✅ 通過 TypeScript 編譯
6. ✅ 驗證三層架構完整性

代碼現在更清楚、更有組織、更易於維護！ 🎉
