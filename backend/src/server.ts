import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import foodRoutes from './routes/foodRoutes';
import mealRoutes from './routes/mealRoutes';
import trackingRoutes from './routes/trackingRoutes';
import authRoutes from './routes/authRoutes';
import userRoutes from './routes/userRoutes';
import { authenticate } from './middleware/authMiddleware';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', authenticate, userRoutes);
app.use('/api/foods', authenticate, foodRoutes);
app.use('/api/meals', authenticate, mealRoutes);
app.use('/api/tracking', authenticate, trackingRoutes);

app.get('/health', (req, res) => {
    res.json({ status: 'ok', message: 'Server is running' });
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
