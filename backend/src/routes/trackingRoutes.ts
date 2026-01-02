import { Router } from 'express';
import { getDailyTracking, logWater, getWeeklyTrends } from '../controllers/trackingController';

const router = Router();

// GET /api/tracking/daily/:date?userId=...
router.get('/daily/:date', getDailyTracking);

// GET /api/tracking/trends/:userId
router.get('/trends/:userId', getWeeklyTrends);

// POST /api/tracking/water
router.post('/water', logWater);

export default router;
