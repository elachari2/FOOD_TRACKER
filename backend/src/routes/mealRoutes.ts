import { Router } from 'express';
import { createMeal, getDailyMeals, deleteMeal } from '../controllers/mealController';

const router = Router();

// POST /api/meals - Log a new meal
router.post('/', createMeal);

// GET /api/meals/:date - Get meals for a specific date
router.get('/:date', getDailyMeals);

// DELETE /api/meals/:id - Delete a meal
router.delete('/:id', deleteMeal);

export default router;
