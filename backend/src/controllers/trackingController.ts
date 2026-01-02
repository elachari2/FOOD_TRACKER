import { Request, Response } from 'express';
import prisma from '../prisma';
import { startOfDay as startOfDate, subDays, format } from 'date-fns';

export const getDailyTracking = async (req: Request, res: Response) => {
    try {
        const { date } = req.params;
        const { userId } = req.query;

        if (!userId) {
            return res.status(400).json({ error: 'User ID is required' });
        }

        const targetDate = new Date(date);
        const startOfDay = new Date(targetDate.setHours(0, 0, 0, 0));
        const endOfDay = new Date(targetDate.setHours(23, 59, 59, 999));

        // 1. Get DailyTracking Record (Water)
        const tracking = await prisma.dailyTracking.findUnique({
            where: {
                userId_date: {
                    userId: Number(userId),
                    date: startOfDay,
                },
            },
        });

        // 2. Get Meals for the day to aggregate macros
        const meals = await prisma.meal.findMany({
            where: {
                userId: Number(userId),
                date: {
                    gte: startOfDay,
                    lte: endOfDay,
                },
            },
            include: {
                items: {
                    include: {
                        food: true,
                    },
                },
            },
        });

        // 3. Aggregate Macros
        let totalCalories = 0;
        let totalProtein = 0;
        let totalCarbs = 0;
        let totalFat = 0;

        meals.forEach((meal: any) => {
            meal.items.forEach((item: any) => {
                // Quantity is usually in grams, nutrition is per 100g (assumed standard schema)
                // Or if simple serving: just multiply. 
                // Let's assume nutrition in DB is "per 100g" and quantity is "grams".
                // factor = quantity / 100
                const factor = item.quantity / 100;

                totalCalories += item.food.calories * factor;
                totalProtein += item.food.protein * factor;
                totalCarbs += item.food.carbs * factor;
                totalFat += item.food.fat * factor;
            });
        });

        const user = await prisma.user.findUnique({
            where: { id: Number(userId) },
            select: {
                calorieTarget: true,
                proteinTarget: true,
                carbsTarget: true,
                fatTarget: true,
            }
        });

        res.json({
            date: startOfDay,
            waterMl: tracking?.waterMl || 0,
            nutrition: {
                calories: Math.round(totalCalories),
                protein: Math.round(totalProtein),
                carbs: Math.round(totalCarbs),
                fat: Math.round(totalFat),
            },
            user
        });
    } catch (error) {
        console.error('Error fetching daily tracking:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

export const logWater = async (req: Request, res: Response) => {
    try {
        const { userId, date, amount } = req.body;

        if (!userId || !date || amount === undefined) {
            return res.status(400).json({ error: 'Missing fields' });
        }

        const targetDate = new Date(date);
        const startOfDay = new Date(targetDate.setHours(0, 0, 0, 0));

        const tracking = await prisma.dailyTracking.upsert({
            where: {
                userId_date: {
                    userId: Number(userId),
                    date: startOfDay,
                },
            },
            update: {
                waterMl: amount, // Set absolute amount, or could increment
                // If increment is desired: waterMl: { increment: amount }
                // For now, strict set from UI state is usually safer for sync
            },
            create: {
                userId: Number(userId),
                date: startOfDay,
                waterMl: amount,
            },
        });

        res.json(tracking);
    } catch (error) {
        console.error('Error logging water:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

export const getWeeklyTrends = async (req: Request, res: Response) => {
    try {
        const { userId } = req.params;
        const days = [];
        const today = new Date();

        for (let i = 6; i >= 0; i--) {
            const date = subDays(today, i);
            const start = startOfDate(date);
            const end = new Date(new Date(start).setHours(23, 59, 59, 999));

            const tracking = await prisma.dailyTracking.findUnique({
                where: { userId_date: { userId: Number(userId), date: start } }
            });

            const meals = await prisma.meal.findMany({
                where: { userId: Number(userId), date: { gte: start, lte: end } },
                include: { items: { include: { food: true } } }
            });

            let calories = 0, protein = 0, carbs = 0, fat = 0;
            meals.forEach(meal => {
                meal.items.forEach(item => {
                    const factor = item.quantity / 100;
                    calories += item.food.calories * factor;
                    protein += item.food.protein * factor;
                    carbs += item.food.carbs * factor;
                    fat += item.food.fat * factor;
                });
            });

            days.push({
                date: format(start, 'yyyy-MM-dd'),
                label: format(start, 'EEE'),
                calories: Math.round(calories),
                protein: Math.round(protein),
                carbs: Math.round(carbs),
                fat: Math.round(fat),
                waterMl: tracking?.waterMl || 0
            });
        }
        res.json(days);
    } catch (error) {
        console.error('Error fetching trends:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};
