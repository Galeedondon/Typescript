# 三层架构引用关系说明

本文档展示了项目中各层的依赖关系，确保数据流是**单向**的。

## 🎯 依赖关系图

```
┌────────────────────────────────────────┐
│         Job Queue Scheduler             │
│     (src/jobs/catImageQueue.ts)        │
└──────────────────┬─────────────────────┘
                   │
                   │ imports
                   ↓
        ┌──────────────────────┐
        │   Controller Layer    │
        │                      │
        │ CatImageController   │
        │                      │
        │ Imports: Service,    │
        │           MQTT,      │
        │           Types      │
        └──────────────┬───────┘
                       │
                       │ calls
                       ↓
        ┌──────────────────────┐
        │   Service Layer      │
        │                      │
        │ CatImageService      │
        │                      │
        │ Imports: Repository  │
        └──────────────┬───────┘
                       │
                       │ calls
                       ↓
        ┌──────────────────────┐
        │ Repository Layer     │
        │                      │
        │CatImageRepository    │
        │                      │
        │ Imports: Prisma      │
        └──────────────┬───────┘
                       │
                       │ uses
                       ↓
        ┌──────────────────────┐
        │   PostgreSQL DB      │
        └──────────────────────┘
```

## 📋 文件依赖关系表

| 文件 | 导入 | 调用 | 说明 |
|------|------|------|------|
| **Job Queue** | Controller | insertCatImage(), testMQTT() | 启动定时任务 |
| **Controller** | Service, MQTT | service.method() | 协调业务流程 |
| **Service** | Repository | repository.method() | 实现业务逻辑 |
| **Repository** | Prisma | prisma.catImage.create() | 数据库操作 |

## 🔄 调用流程示例

### 场景：从 Job Queue 执行 insertCatImage

```
catImageQueue.ts
    │
    ├─ import { CatImageController }
    │
    └─ await controller.insertCatImage()
            │
            CatImageController.insertCatImage()
            │
            ├─ this.service = new CatImageService()  ✅
            │
            └─ await this.service.insertCatImageFromAPI()
                    │
                    CatImageService.insertCatImageFromAPI()
                    │
                    ├─ fetch('https://cataas.com/cat?json=true')
                    │
                    ├─ this.repository = new CatImageRepository()  ✅
                    │
                    └─ await this.repository.createCatImage(catData)
                            │
                            CatImageRepository.createCatImage()
                            │
                            ├─ this.prisma = new PrismaClient()  ✅
                            │
                            └─ await this.prisma.catImage.create()
                                    │
                                    PostgreSQL Database  ✅
```

## ✅ 正确的导入关系

### CatImageController.ts （控制层）
```typescript
// ✅ 可以导入：
import { CatImageService } from '../services/CatImageService.js';
import { MQTTClient } from '../routes/mqtt.js';
import type { MQTTConfig } from '../types.js';

// ❌ 不能导入：
// import { CatImageRepository } from '../repositories/CatImageRepository.js';
// (直接跳过 Service 层)
```

### CatImageService.ts （服务层）
```typescript
// ✅ 可以导入：
import { CatImageRepository } from '../repositories/CatImageRepository.js';

// ❌ 不能导入：
// import { CatImageController } from '../controllers/CatImageController.js';
// (向下调用会形成循环)
// import { MQTTClient } from '../routes/mqtt.js';
// (外部系统只在 Controller 处理)
```

### CatImageRepository.ts （数据访问层）
```typescript
// ✅ 可以导入：
import { PrismaClient } from '../generated/prisma/index.js';

// ❌ 不能导入：
// import { CatImageService } from '../services/CatImageService.js';
// (不能反向调用上层)
```

## 🚫 禁止的导入关系

```
❌ Controller ← Service          (Service 反向调用 Controller)
❌ Service ← Repository           (Repository 反向调用 Service)
❌ Controller → Repository        (跳过 Service 层)
❌ Repository → MQTT             (Repository 不应处理外部系统)
❌ Service → MQTT               (MQTT 只在 Controller 处理)
```

## ✨ 引用检查清单

- ✅ Controller 只导入 Service（和 MQTT 等外部系统）
- ✅ Service 只导入 Repository
- ✅ Repository 只导入 Prisma ORM
- ✅ 没有循环导入
- ✅ 没有向下层返回调用
- ✅ 每层职责清晰

## 📊 各层暴露的方法

### Controller (CatImageController)
```typescript
// 公开方法
async insertCatImage()
async getCatImageByCategory(category: string)
async testMQTT()
async getAllSubCatImages()
```

### Service (CatImageService)
```typescript
// 公开方法（仅供 Controller 调用）
async insertCatImageFromAPI()
async insertSubCatImages(catImagesData: any)
async getCatImageByCategory(category: string)
async getAllSubCatImages()
async disconnect()
```

### Repository (CatImageRepository)
```typescript
// 公开方法（仅供 Service 调用）
async createCatImage(catData)
async createSubCatImage(catData)
async getCatImageByCategory(category: string)
async getAllSubCatImages()
async disconnect()
```

## 🎓 添加新方法时的步骤

假设要添加"删除猫咪图片"功能：

### 1️⃣ 在 Repository 添加数据库方法
```typescript
// src/repositories/CatImageRepository.ts
async deleteCatImage(id: string) {
  return await this.prisma.catImage.delete({
    where: { id },
  });
}
```

### 2️⃣ 在 Service 添加业务逻辑
```typescript
// src/services/CatImageService.ts
async deleteCatImageById(id: string) {
  try {
    // 验证权限等业务逻辑
    const result = await this.repository.deleteCatImage(id);
    console.log(`✅ 删除成功: ${id}`);
    return result;
  } catch (error: any) {
    console.error(`❌ 删除失败: ${error.message}`);
    throw error;
  }
}
```

### 3️⃣ 在 Controller 添加流程控制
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

### 4️⃣ （可选）在兼容层导出接口
```typescript
// src/routes/myTestMqtt.ts
export async function deleteCatImage(id: string) {
  return await controller.deleteCatImage(id);
}
```

## ✅ 验证三层架构完整性

运行编译验证没有循环导入：
```bash
npm run build
```

如果出现错误，检查：
1. 是否有不应该的向下或向上的导入
2. 是否有循环导入
3. 各层是否与定义的职责一致

## 📚 参考

- [MVC 架构模式](https://en.wikipedia.org/wiki/Model%E2%80%93view%E2%80%93controller)
- [Repository 模式](https://www.martinfowler.com/eaaCatalog/repository.html)
- [SOLID 原则](https://en.wikipedia.org/wiki/SOLID)
