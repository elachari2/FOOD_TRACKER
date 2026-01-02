import { Request, Response } from 'express';
import prisma from '../prisma';
import * as nutritionService from '../services/nutritionService';

export const searchFoods = async (req: Request, res: Response) => {
    try {
        const { q } = req.query;

        if (!q || typeof q !== 'string') {
            return res.status(400).json({ error: 'Search query is required' });
        }

        // 1. Search Local Database
        const localFoods = await prisma.food.findMany({
            where: {
                name: {
                    contains: q,
                    mode: 'insensitive',
                },
            },
            take: 10,
        });

        // 2. Search Nutritionix External API
        const externalResults = await nutritionService.searchInstant(q);

        // 3. Merge and Normalize
        // Map local products to a consistent format
        const formattedLocal = localFoods.map(f => ({
            id: f.id,
            name: f.name,
            calories: f.calories,
            protein: f.protein,
            carbs: f.carbs,
            fat: f.fat,
            imageUrl: f.imageUrl,
            isLocal: true
        }));

        // Map Nutritionix "common" results
        const formattedCommon = (externalResults.common || []).slice(0, 5).map((f: any) => ({
            id: null,
            name: f.food_name,
            imageUrl: f.photo?.thumb,
            isLocal: false,
            isExternal: true,
            isCommon: true
        }));

        // Map Nutritionix "branded" results
        const formattedBranded = (externalResults.branded || []).slice(0, 10).map((f: any) => ({
            id: null,
            externalId: f.nix_item_id,
            name: f.food_name,
            brandName: f.brand_name,
            calories: f.nf_calories,
            imageUrl: f.photo?.thumb,
            isLocal: false,
            isExternal: true,
            isBranded: true
        }));

        const results = [...formattedLocal, ...formattedCommon, ...formattedBranded];

        res.json(results);
    } catch (error) {
        console.error('Error searching foods:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

export const getFoodDetails = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const { name, isExternal } = req.query;

        // If it's an external food, fetch detailed nutrients using the code (nix_item_id)
        if (isExternal === 'true') {
            const foodName = name as string;
            // For OFF, the 'id' passed from SearchScreen is actually the barcode (nix_item_id)
            const code = id;

            // 1. Check if we already have it cached in local DB
            let food = await prisma.food.findFirst({
                where: { name: foodName }
            });

            if (food) {
                return res.json(food);
            }

            // 2. Not cached: Fetch from Open Food Facts
            const details = await nutritionService.getNutrientsByCode(code);
            if (!details) {
                return res.status(404).json({ error: 'Food details not found' });
            }

            // 3. Cache it in our DB for future use
            food = await prisma.food.create({
                data: {
                    name: details.food_name,
                    calories: details.nf_calories || 0,
                    protein: details.nf_protein || 0,
                    carbs: details.nf_total_carbohydrate || 0,
                    fat: details.nf_total_fat || 0,
                    imageUrl: details.photo?.thumb,
                }
            });

            return res.json(food);
        }

        // Standard local fetch
        const food = await prisma.food.findUnique({
            where: { id: Number(id) }
        });

        if (!food) {
            return res.status(404).json({ error: 'Food not found' });
        }

        res.json(food);
    } catch (error) {
        console.error('Error getting food details:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};
