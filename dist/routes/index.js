import { PrismaClient } from '../generated/prisma/index.js';
const prisma = new PrismaClient({});
async function main() {
    try {
        console.log('🚀 Prisma + TypeScript CRUD 開始執行...');
        // C - Create 新增
        const newUser = await prisma.user.create({
            data: {
                name: '小芬',
                email: 'XiauFen@example.com',
            },
        });
        console.log('✅ 新增成功：', newUser);
        // R - Read 查詢全部
        const allUsers = await prisma.user.findMany({
            orderBy: { id: 'asc' },
        });
        console.log('\n📋 全部使用者：');
        console.table(allUsers);
        // R - Read 查詢單筆
        const oneUser = await prisma.user.findUnique({
            where: { id: newUser.id },
        });
        console.log('\n🔍 找到單筆：', oneUser);
        // U - Update 修改
        const updatedUser = await prisma.user.update({
            where: { id: newUser.id },
            data: { name: '小芬大大' },
        });
        console.log('\n🔄 修改成功：', updatedUser);
        // D - Delete 刪除（想測試時再把註解拿掉）
        // await prisma.user.delete({
        //   where: { id: newUser.id },
        // });
        // console.log('🗑️ 刪除成功');
    }
    catch (error) {
        console.error('❌ 發生錯誤：', error.message);
    }
    finally {
        await prisma.$disconnect();
        console.log('\n👋 Prisma 連線已關閉，程式結束');
    }
}
main();
