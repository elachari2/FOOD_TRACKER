import { Request, Response } from 'express';
import prisma from '../prisma';

// POST /api/meals
export const createMeal = async (req: Request, res: Response) => {
    try {
        const { type, date, userId, items } = req.body;

        if (!userId || !type || !date || !items || !Array.isArray(items)) {
            return res.status(400).json({ error: 'Missing required fields' });
        }

        // Create the meal and its items in a transaction
        const meal = await prisma.meal.create({
            data: {
                type,
                date: new Date(date),
                userId,
                items: {
                    create: items.map((item: any) => ({
                        foodId: item.foodId,
                        quantity: item.quantity,
                    })),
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

        res.status(201).json(meal);
    } catch (error) {
        console.error('Error creating meal:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

// GET /api/meals/:date (YYYY-MM-DD)?userId=...
export const getDailyMeals = async (req: Request, res: Response) => {
    try {
        const { date } = req.params;
        const { userId } = req.query;

        if (!userId) {
            return res.status(400).json({ error: 'User ID is required' });
        }

        // Parse date (start and end of day)
        const targetDate = new Date(date);
        const startOfDay = new Date(targetDate.setHours(0, 0, 0, 0));
        const endOfDay = new Date(targetDate.setHours(23, 59, 59, 999));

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
            orderBy: {
                createdAt: 'asc',
            },
        });

        res.json(meals);
    } catch (error) {
        console.error('Error fetching meals:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

export const deleteMeal = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const { userId } = req.query;

        if (!userId) {
            return res.status(400).json({ error: 'User ID is required' });
        }

        const meal = await prisma.meal.findUnique({
            where: { id: Number(id) }
        });

        if (!meal || meal.userId !== Number(userId)) {
            return res.status(404).json({ error: 'Meal not found or unauthorized' });
        }

        await prisma.mealItem.deleteMany({
            where: { mealId: Number(id) }
        });

        await prisma.meal.delete({
            where: { id: Number(id) }
        });

        res.json({ message: 'Meal deleted successfully' });
    } catch (error) {
        console.error('Error deleting meal:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};
