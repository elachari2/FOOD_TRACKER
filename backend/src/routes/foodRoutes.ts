import { Router } from 'express';
import { searchFoods, getFoodDetails } from '../controllers/foodController';

const router = Router();

// GET /api/foods?q=...
router.get('/', searchFoods);

// GET /api/foods/:id - Get details (with external fallback)
router.get('/:id', getFoodDetails);

export default router;
