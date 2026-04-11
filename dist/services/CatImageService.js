import { CatImageRepository } from '../repositories/CatImageRepository.js';
export class CatImageService {
    repository;
    constructor() {
        this.repository = new CatImageRepository();
    }
    /**
     * 从 cataas API 获取猫咪图片并存入数据库
     */
    async insertCatImageFromAPI() {
        try {
            const res = await fetch('https://cataas.com/cat?json=true');
            const cat = await res.json();
            const catData = {
                id: cat.id,
                tags: cat.tags || [],
                created_at: new Date().toISOString(),
                url: cat.url,
                mimetype: cat.mimetype,
            };
            const newCatData = await this.repository.createCatImage(catData);
            console.log('✅ 新增成功：', newCatData);
            return newCatData;
        }
        catch (error) {
            console.error('❌ 發生錯誤：', error.message);
            throw error;
        }
    }
    /**
     * 从 MQTT 订阅接收的数据插入数据库
     */
    async insertSubCatImages(catImagesData) {
        try {
            const dataArray = Array.isArray(catImagesData) ? catImagesData : [catImagesData];
            const results = [];
            for (const cat of dataArray) {
                // 验证必要字段
                if (!cat.id || !cat.url) {
                    console.warn(`⚠️  跳過無效數據: 缺少必要字段`);
                    continue;
                }
                try {
                    const catData = {
                        id: cat.id,
                        tags: cat.tags || [],
                        created_at: cat.created_at || new Date().toISOString(),
                        url: cat.url,
                        mimetype: cat.mimetype || 'image/unknown',
                    };
                    const newCatData = await this.repository.createSubCatImage(catData);
                    console.log(`✅ 已新增到 subCatImage: ${cat.id}`);
                    results.push(newCatData);
                }
                catch (error) {
                    if (error.code === 'P2002') {
                        console.log(`ℹ️  ${cat.id} 已存在於數據庫`);
                    }
                    else {
                        console.error(`❌ 新增失敗 (${cat.id}): ${error.message}`);
                    }
                }
            }
            return results;
        }
        catch (error) {
            console.error('❌ 處理數據錯誤：', error.message);
            throw error;
        }
    }
    /**
     * 按分类获取猫咪图片
     */
    async getCatImageByCategory(category) {
        try {
            const catImages = await this.repository.getCatImageByCategory(category);
            console.log(`\n📋 All ${category} cats! ：`);
            console.table(catImages);
            return catImages;
        }
        catch (error) {
            console.error('❌ 查詢錯誤：', error.message);
            return [];
        }
    }
    /**
     * 获取所有订阅的猫咪图片
     */
    async getAllSubCatImages() {
        try {
            const catImages = await this.repository.getAllSubCatImages();
            console.log(`\n📋 All subscribed cats!`);
            console.table(catImages);
            return catImages;
        }
        catch (error) {
            console.error('❌ 查詢錯誤：', error.message);
            return [];
        }
    }
    /**
     * 断开数据库连接
     */
    async disconnect() {
        await this.repository.disconnect();
        console.log('\n👋 Prisma 連線已關閉');
    }
}
