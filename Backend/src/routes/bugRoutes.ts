import express from 'express';
import { protect } from '../middleware/auth';
import {
  getBugs,
  createBug,
  updateBugStatus,
  deleteBug,
  updateBug,
  getBugById
} from '../controllers/bugController';

const router = express.Router();

router.route('/')
  .get(getBugs as any)
  .post(protect as any, createBug as any);

router.route('/:id')
  .get(getBugById as any)
  .patch(protect as any, updateBugStatus as any)
  .post(protect as any, updateBug as any)
  .delete(protect as any, deleteBug as any);

export default router;
