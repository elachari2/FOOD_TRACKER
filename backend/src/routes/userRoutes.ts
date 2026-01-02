import { Router } from 'express';
import { updateProfile, getProfile } from '../controllers/userController';
import { authenticate } from '../middleware/authMiddleware';

const router = Router();

router.get('/:userId', authenticate, getProfile);
router.put('/:userId', authenticate, updateProfile);

export default router;
