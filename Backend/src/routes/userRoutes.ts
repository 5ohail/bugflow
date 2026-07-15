import express from 'express';
import { registerUser, loginUser, verifyEmail, getUsers } from '../controllers/userController';
import { protect } from '../middleware/auth';

const router = express.Router();

router.post('/register', registerUser as any);
router.post('/login', loginUser as any);
router.get('/verify/:token', verifyEmail as any);
router.get('/', protect as any, getUsers as any);

export default router;
