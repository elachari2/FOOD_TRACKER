import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
    console.log('Seeding database...');

    // 1. Create a Test User (with hashed password)
    const hashedPassword = await bcrypt.hash('password123', 10);
    const testUser = await prisma.user.upsert({
        where: { email: 'test@example.com' },
        update: { password: hashedPassword },
        create: {
            email: 'test@example.com',
            password: hashedPassword,
            name: 'Test User',
        },
    });
    console.log(`Created/Updated user: ${testUser.email}`);

    // 2. Add some Basic Foods
    const foods = [
        { name: 'Banana', calories: 89, protein: 1.1, carbs: 22.8, fat: 0.3 },
        { name: 'Chicken Breast (100g)', calories: 165, protein: 31, carbs: 0, fat: 3.6 },
        { name: 'Rice (White, Cooked, 100g)', calories: 130, protein: 2.7, carbs: 28, fat: 0.3 },
        { name: 'Broccoli (100g)', calories: 34, protein: 2.8, carbs: 6.6, fat: 0.4 },
        { name: 'Egg (Large)', calories: 78, protein: 6, carbs: 0.6, fat: 5 },
        { name: 'Apple', calories: 52, protein: 0.3, carbs: 14, fat: 0.2 },
        { name: 'Oatmeal (100g)', calories: 68, protein: 2.4, carbs: 12, fat: 1.4 },
        { name: 'Salmon (100g)', calories: 208, protein: 20, carbs: 0, fat: 13 },
        { name: 'Avocado (100g)', calories: 160, protein: 2, carbs: 9, fat: 15 },
        { name: 'Greek Yogurt (100g)', calories: 59, protein: 10, carbs: 3.6, fat: 0.4 },
    ];



    for (const food of foods) {
        const existing = await prisma.food.findFirst({
            where: { name: food.name }
        });

        if (!existing) {
            await prisma.food.create({ data: food });
        } else {
            await prisma.food.update({
                where: { id: existing.id },
                data: food
            });
        }
    }
    console.log(`Added/Updated food items.`);

    console.log('Seeding finished.');
}

main()
    .then(async () => {
        await prisma.$disconnect();
    })
    .catch(async (e) => {
        console.error(e);
        await prisma.$disconnect();
        process.exit(1);
    });
