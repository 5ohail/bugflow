import express from 'express';
import {
  getNotifications,
  markAllRead,
  markAsRead,
  deleteNotification
} from '../controllers/notificationController';
import { protect } from '../middleware/auth';

const router = express.Router();

router.use(protect as any);

router.get('/', getNotifications as any);
router.put('/read-all', markAllRead as any);
router.put('/:id/read', markAsRead as any);
router.delete('/:id', deleteNotification as any);

export default router;
