import { Router } from 'express';
import { healthCheck } from '../controllers/healthController.js';
import authRoutes from './auth.js';
import profileRoutes from './profile.js';
import matchRoutes from './matches.js';
import sessionRoutes from './sessions.js';

const router = Router();

router.get('/health', healthCheck);
router.use('/auth', authRoutes);
router.use('/profile', profileRoutes);
router.use('/matches', matchRoutes);
router.use('/sessions', sessionRoutes);

export default router;
