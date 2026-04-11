import { PrismaClient } from '../generated/prisma/index.js';
export class CatImageRepository {
    prisma;
    constructor() {
        this.prisma = new PrismaClient();
    }
    /**
     * 创建猫咪图片记录
     */
    async createCatImage(catData) {
        return await this.prisma.catImage.create({
            data: {
                id: catData.id,
                tags: catData.tags,
                created_at: catData.created_at,
                url: catData.url,
                mimetype: catData.mimetype,
            },
        });
    }
    /**
     * 创建订阅猫咪图片记录
     */
    async createSubCatImage(catData) {
        return await this.prisma.subCatImage.create({
            data: {
                id: catData.id,
                tags: catData.tags,
                created_at: catData.created_at,
                url: catData.url,
                mimetype: catData.mimetype,
            },
        });
    }
    /**
     * 按分类获取猫咪图片
     */
    async getCatImageByCategory(category) {
        return await this.prisma.catImage.findMany({
            where: {
                tags: {
                    has: category,
                },
            },
            orderBy: { created_at: 'desc' },
        });
    }
    /**
     * 获取所有订阅的猫咪图片
     */
    async getAllSubCatImages() {
        return await this.prisma.subCatImage.findMany({
            orderBy: { created_at: 'desc' },
        });
    }
    /**
     * 断开 Prisma 连接
     */
    async disconnect() {
        await this.prisma.$disconnect();
    }
}
