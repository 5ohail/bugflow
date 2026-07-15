import express from 'express';
import { getProjects, createProject, updateProjects } from '../controllers/projectController';
import { protect } from '../middleware/auth';

const router = express.Router();

router.route('/')
  .get(getProjects as any)
  .post(protect as any, createProject as any);

router.route('/:id')
  .post(protect as any, updateProjects as any);

export default router;
