# MQTTClient 快速參考卡

## 新的方法名稱

### 連接管理
```typescript
import { createMQTTClient } from './config/mqttConfig';

const client = createMQTTClient();

// 連接
await client.connectAsync();

// 斷開
await client.disconnectAsync();

// 檢查連接狀態
const isConnected = client.getIsConnected();
```

### 發佈訊息
```typescript
// 發佈單個訊息
await client.publishAsync('/topic', 'message', 1);

// 發佈 JSON 訊息
const data = { id: 'cat-123', name: 'Fluffy' };
await client.publishAsync('/cats', JSON.stringify(data), 1);
```

### 訂閱主題
```typescript
// 訂閱單個主題
await client.subscribeAsync('/topic', 1);

// 訂閱多個主題
await client.subscribeMultipleAsync([
  '/topic/1',
  '/topic/2',
  '/topic/3'
]);

// 取消訂閱
await client.unsubscribeAsync('/topic');

// 獲取已訂閱主題列表
const topics = client.getSubscribedTopics();
```

### 訊息處理
```typescript
// 註冊訊息處理器
client.onMessage((topic, message) => {
  console.log(`Topic: ${topic}`);
  console.log(`Message: ${message}`);
});

// 取消註冊訊息處理器
const handler = (topic: string, message: string) => {
  // ...
};
client.offMessage(handler);
```

## 配置管理

### 從環境變數獲取配置
```typescript
import { getMQTTConfig } from './config/mqttConfig';

const config = getMQTTConfig();
// 驗證並返回環境變數配置
```

### 創建 MQTT 客户端（推薦）
```typescript
import { createMQTTClient } from './config/mqttConfig';

const client = createMQTTClient();
// 使用工廠方法創建完全配置的客户端
```

### 使用自訂配置（測試用）
```typescript
import { getMQTTConfigWithOverrides } from './config/mqttConfig';

const testConfig = getMQTTConfigWithOverrides({
  brokerUrl: 'mqtt://test-broker:1883',
  clientId: 'test-client'
});

const client = new MQTTClient(testConfig);
```

## 環境變數設置

`.env` 文件:
```
MQTT_BROKER_URL=mqtt://broker.emqx.io:1883
MQTT_USERNAME=emqx
MQTT_PASSWORD=public
```

## 完整流程示例

```typescript
import { createMQTTClient } from './config/mqttConfig';

async function demonstrateMQTT() {
  const client = createMQTTClient();
  
  try {
    // 1. 連接
    console.log('正在連接...');
    await client.connectAsync();
    console.log('✅ 已連接');
    
    // 2. 訂閱主題
    console.log('訂閱 /cats/cool 主題...');
    await client.subscribeAsync('/cats/cool', 1);
    
    // 3. 監聽訊息
    client.onMessage((topic, message) => {
      console.log(`📨 收到訊息於 ${topic}:`);
      console.log(message);
    });
    
    // 4. 發佈訊息
    console.log('發佈訊息...');
    const catData = {
      id: 'cat-123',
      name: 'Felix',
      tags: ['cool', 'funny']
    };
    await client.publishAsync('/cats/cool', JSON.stringify(catData), 1);
    
    // 5. 等待
    await new Promise(resolve => setTimeout(resolve, 5000));
    
    // 6. 斷開連接
    console.log('斷開連接...');
    await client.disconnectAsync();
    console.log('✅ 已斷開');
    
  } catch (error) {
    console.error('❌ 錯誤:', error);
  }
}

demonstrateMQTT();
```

## 常用 QoS 值

- `0` - At most once (最多一次) - 不保證傳遞
- `1` - At least once (至少一次) - 保證至少傳遞一次 ⭐ 推薦
- `2` - Exactly once (恰好一次) - 保證恰好傳遞一次

## 錯誤處理

```typescript
try {
  await client.connectAsync();
} catch (error) {
  if (error instanceof Error) {
    console.error(`連接失敗: ${error.message}`);
  }
}

try {
  await client.publishAsync('/topic', 'message');
} catch (error) {
  console.error('發佈失敗:', error);
}
```

## 遷移檢查清單

如果您有舊代碼需要更新，檢查：

- [ ] 使用 `connectAsync()` 而不是 `connect()`
- [ ] 使用 `publishAsync()` 而不是 `publish()`
- [ ] 使用 `subscribeAsync()` 而不是 `subscribe()`
- [ ] 使用 `subscribeMultipleAsync()` 而不是 `subscribeMultiple()`
- [ ] 使用 `unsubscribeAsync()` 而不是 `unsubscribe()`
- [ ] 使用 `disconnectAsync()` 而不是 `disconnect()`
- [ ] 使用 `getIsConnected()` 而不是 `isConnected()`
- [ ] 使用 `onMessage()` 而不是 `on('message')`
- [ ] 導入來自 `src/clients/MQTTClient` 而不是 `src/routes/mqtt`

## 文件位置

| 檔案 | 路徑 | 用途 |
|-----|------|------|
| MQTTClient | `src/clients/MQTTClient.ts` | 核心客户端實現 |
| 配置工廠 | `src/config/mqttConfig.ts` | 創建配置和客户端 |
| 環境驗證 | `src/config/envValidator.ts` | 驗證環境變數 |
| 兼容層 | `src/routes/mqtt.ts` | ⚠️ 向後兼容（已棄用） |
| API 路由 | `src/routes/mqtt-api.ts` | MQTT REST 端點 |
| 控制器 | `src/controllers/CatImageController.ts` | 業務邏輯示例 |

---

**最後更新**: 2024-04-11  
**狀態**: ✅ 完成並驗證
