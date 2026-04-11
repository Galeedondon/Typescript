import { CatImageController } from '../controllers/CatImageController.js';

const controller = new CatImageController();

/**
 * 从 API 插入猫咪图片
 */
export async function insertCatImage() {
  return await controller.insertCatImage();
}

/**
 * MQTT 发布与订阅测试
 */
export async function testMQTT() {
  return await controller.testMQTT();
}

/**
 * 按分类获取猫咪图片
 */
export async function getCatImageByCategory(category: string) {
  return await controller.getCatImageByCategory(category);
}

/**
 * 获取所有订阅的猫咪图片
 */
export async function getAllSubCatImages() {
  return await controller.getAllSubCatImages();
}