import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import prisma from './config/db';
import userRoutes from './routes/userRoutes';
import bugRoutes from './routes/bugRoutes';
import projectRoutes from './routes/projectRoutes';
import notificationRoutes from './routes/notifcationRoutes';
import { errorHandler } from './middleware/errorMiddleware';

dotenv.config();

const app = express();

// 1. MIDDLEWARE
app.use(cors());
app.use(express.json());

// 2. DATABASE CONNECTION CHECK AT STARTUP
prisma.$connect()
  .then(() => {
    console.log('PostgreSQL Database connected successfully via Prisma.');
  })
  .catch((err) => {
    console.error('PostgreSQL connection failed:', err.message);
    process.exit(1);
  });

// 3. HEALTH CHECK
app.get('/test', (req, res) => {
  res.send('API is running!');
});

// 4. ROUTES
app.use('/api/users', userRoutes);
app.use('/api/bugs', bugRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/notifications', notificationRoutes);

// 5. ERROR MIDDLEWARE
app.use(errorHandler as any);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
