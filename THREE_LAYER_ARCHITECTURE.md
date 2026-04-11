# 三层架构 (MVC) 说明

本项目采用标准的三层架构设计模式，将代码分离为 **Repository**、**Service** 和 **Controller** 三层。

## 🏗️ 架构概览

```
Controller (业务流程控制层)
    ↓
Service (业务逻辑层)
    ↓
Repository (数据访问层)
    ↓
Database (PostgreSQL)
```

## 📁 目录结构

```
src/
├── controllers/
│   └── CatImageController.ts       # 控制层 - 业务流程控制
├── services/
│   └── CatImageService.ts          # 服务层 - 业务逻辑实现
├── repositories/
│   └── CatImageRepository.ts       # 数据访问层 - 数据库操作
├── routes/
│   ├── mqtt.ts                     # MQTT 客户端
│   ├── myTestMqtt.ts               # 导出函数接口（兼容层）
│   └── index.ts
├── jobs/
│   └── catImageQueue.ts            # Redis 任务队列
└── ...
```

## 📋 各层职责

### 1️⃣ **Repository 层** (`src/repositories/CatImageRepository.ts`)

**职责**：数据库操作的最低层，处理所有 CRUD 操作

**特点**：
- 只负责数据库的增删改查
- 不包含业务逻辑
- 通过 Prisma ORM 与数据库通信

**示例方法**：
```typescript
class CatImageRepository {
  // 创建记录
  async createCatImage(catData) { }
  
  // 读取记录
  async getCatImageByCategory(category) { }
  
  // 更新和删除类似
}
```

**使用场景**：
- 仅在 Service 层调用
- 不应在 Controller 或其他地方直接调用

---

### 2️⃣ **Service 层** (`src/services/CatImageService.ts`)

**职责**：实现业务逻辑，协调多个 Repository 操作

**特点**：
- 包含业务规则和验证
- 可以调用一个或多个 Repository
- 处理数据转换和聚合

**示例方法**：
```typescript
class CatImageService {
  // 从 API 获取数据并插入数据库
  async insertCatImageFromAPI() {
    const catData = await fetch(/* ... */);
    return await this.repository.createCatImage(catData);
  }
  
  // 插入多条订阅数据
  async insertSubCatImages(catImagesData) {
    for (const cat of dataArray) {
      // 验证数据
      if (!cat.id || !cat.url) continue;
      // 调用 Repository 插入
      await this.repository.createSubCatImage(cat);
    }
  }
}
```

**使用场景**：
- 业务逻辑的主要实现地
- 在 Controller 中调用
- 可以在 Job 队列中调用

---

### 3️⃣ **Controller 层** (`src/controllers/CatImageController.ts`)

**职责**：控制应用流程，协调 Service 和其他组件的调用

**特点**：
- 处理整个操作流程（如 MQTT 发布-订阅）
- 不包含业务逻辑细节
- 与 MQTT、Redis 等外部系统集成

**示例方法**：
```typescript
class CatImageController {
  // 单纯调用 Service
  async insertCatImage() {
    await this.service.insertCatImageFromAPI();
  }
  
  // 复杂的业务流程（MQTT 发布+订阅）
  async testMQTT() {
    // 1. 连接 MQTT
    // 2. 订阅主题
    // 3. 发布消息
    // 4. 监听消息
    // 5. 调用 Service 插入数据
    // 6. 断开连接
  }
}
```

**使用场景**：
- 在 API 路由中调用
- 在 Job 队列中调用
- 作为应用的入口点

---

### 4️⃣ **兼容层** (`src/routes/myTestMqtt.ts`)

**职责**：导出与 Controller 相同签名的函数，保持向后兼容

**示例**：
```typescript
// 直接调用 Controller 的方法
export async function insertCatImage() {
  return await controller.insertCatImage();
}

export async function testMQTT() {
  return await controller.testMQTT();
}
```

**为什么需要**：
- 保持现有代码的兼容性（如 Job 队列）
- 提供统一的导入接口
- 便于后续迁移

---

## 🔄 数据流示例

### 场景：插入猫咪图片

```
Job Queue (scheduler)
        ↓
Controller.insertCatImage()
        ↓
Service.insertCatImageFromAPI()
        ├─→ fetch('https://cataas.com/cat?json=true')
        ├─→ Repository.createCatImage(catData)
        │        ↓
        │   prisma.catImage.create()
        │        ↓
        │   PostgreSQL
        └─→ console.log('✅ 新增成功')
```

### 场景：MQTT 发布与订阅

```
Job Queue (scheduler)
        ↓
Controller.testMQTT()
        ├─→ MQTTClient.connect()
        ├─→ MQTTClient.subscribe()
        ├─→ Service.getCatImageByCategory()
        │        ↓
        │   Repository.getCatImageByCategory()
        │        ↓
        │   PostgreSQL
        ├─→ MQTTClient.publish()
        ├─→ On message received:
        │   └─→ Service.insertSubCatImages()
        │        ↓
        │   Repository.createSubCatImage()
        │        ↓
        │   PostgreSQL
        └─→ MQTTClient.disconnect()
```

---

## 💡 添加新功能的步骤

### 假设要添加"删除猫咪图片"功能

#### 1️⃣ 在 Repository 添加方法

```typescript
// src/repositories/CatImageRepository.ts
async deleteCatImage(id: string) {
  return await this.prisma.catImage.delete({
    where: { id },
  });
}
```

#### 2️⃣ 在 Service 添加业务逻辑

```typescript
// src/services/CatImageService.ts
async deleteCatImageById(id: string) {
  try {
    const result = await this.repository.deleteCatImage(id);
    console.log(`✅ 删除成功: ${id}`);
    return result;
  } catch (error: any) {
    console.error(`❌ 删除失败: ${error.message}`);
    throw error;
  }
}
```

#### 3️⃣ 在 Controller 添加控制流程

```typescript
// src/controllers/CatImageController.ts
async deleteCatImage(id: string) {
  try {
    const result = await this.service.deleteCatImageById(id);
    return result;
  } catch (error) {
    console.error('❌ deleteCatImage 失败:', error);
    throw error;
  }
}
```

#### 4️⃣ 在 myTestMqtt.ts 导出接口（可选）

```typescript
// src/routes/myTestMqtt.ts
export async function deleteCatImage(id: string) {
  return await controller.deleteCatImage(id);
}
```

---

## ✅ 架构优势

| 优势 | 说明 |
|------|------|
| **单一责任** | 每层只做一件事 |
| **易于测试** | 可以单独测试每一层 |
| **易于维护** | 代码清晰，修改影响小 |
| **易于扩展** | 添加新功能不影响现有代码 |
| **代码复用** | Service 可被多个 Controller 使用 |
| **数据访问隔离** | 修改 ORM 只需改 Repository |

---

## 🚫 常见错误

❌ **不要在 Repository 中写业务逻辑**
```typescript
// ❌ 错误
async createCatImage(data) {
  // 不要在这里写条件判断或复杂逻辑
  if (data.tags.length > 10) {
    data.tags = data.tags.slice(0, 10);
  }
  return await this.prisma.catImage.create({ data });
}
```

✅ **应该在 Service 中处理**
```typescript
// ✅ 正确
async insertCatImageFromAPI() {
  const cat = await fetch(/* ... */);
  if (cat.tags.length > 10) {
    cat.tags = cat.tags.slice(0, 10);
  }
  return await this.repository.createCatImage(cat);
}
```

---

❌ **不要在 Controller 中写 SQL 查询或数据库逻辑**
```typescript
// ❌ 错误
async deleteCatImage(id) {
  return await this.prisma.catImage.delete({ where: { id } });
}
```

✅ **应该通过 Service**
```typescript
// ✅ 正确
async deleteCatImage(id) {
  return await this.service.deleteCatImageById(id);
}
```

---

## 📚 参考资源

- [三层架构模式](https://en.wikipedia.org/wiki/Multitier_architecture)
- [Repository 模式](https://www.martinfowler.com/eaaCatalog/repository.html)
- [Service 层模式](https://en.wikipedia.org/wiki/Service_layer_pattern)
