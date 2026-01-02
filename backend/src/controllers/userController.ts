import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const updateProfile = async (req: Request, res: Response) => {
    const { userId } = req.params;
    const {
        age, weight, height, gender,
        activityLevel, goal, calorieTarget,
        proteinTarget, carbsTarget, fatTarget
    } = req.body;

    try {
        const user = await prisma.user.update({
            where: { id: Number(userId) },
            data: {
                age: age ? Number(age) : undefined,
                weight: weight ? Number(weight) : undefined,
                height: height ? Number(height) : undefined,
                gender,
                activityLevel,
                goal,
                calorieTarget: calorieTarget ? Number(calorieTarget) : undefined,
                proteinTarget: proteinTarget ? Number(proteinTarget) : undefined,
                carbsTarget: carbsTarget ? Number(carbsTarget) : undefined,
                fatTarget: fatTarget ? Number(fatTarget) : undefined,
            },
        });

        res.json(user);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to update profile' });
    }
};

export const getProfile = async (req: Request, res: Response) => {
    const { userId } = req.params;

    try {
        const user = await prisma.user.findUnique({
            where: { id: Number(userId) },
            select: {
                id: true,
                email: true,
                name: true,
                age: true,
                weight: true,
                height: true,
                gender: true,
                activityLevel: true,
                goal: true,
                calorieTarget: true,
                proteinTarget: true,
                carbsTarget: true,
                fatTarget: true,
            }
        });

        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        res.json(user);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to fetch profile' });
    }
};
