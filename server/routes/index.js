import { Router } from 'express';
import { healthCheck } from '../controllers/healthController.js';
import authRoutes from './auth.js';
import profileRoutes from './profile.js';
import matchRoutes from './matches.js';
import sessionRoutes from './sessions.js';
import videoRoutes from './video.js';
import achievementRoutes from './achievements.js';
import gamificationRoutes from './gamification.js';

const router = Router();

router.get('/health', healthCheck);
router.use('/auth', authRoutes);
router.use('/profile', profileRoutes);
router.use('/matches', matchRoutes);
router.use('/sessions', sessionRoutes);
router.use('/video', videoRoutes);
router.use('/achievements', achievementRoutes);
router.use('/gamification', gamificationRoutes);

export default router;
