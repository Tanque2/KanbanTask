import { Router } from 'express';
import { requireAuth } from '../middlewares/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import authRoutes from './authRoutes.js';
import listRoutes from './listRoutes.js';
import cardRoutes from './cardRoutes.js';
import { getBoard, getSummary } from '../controllers/boardController.js';

const router = Router();

router.get('/health', (_req, res) => res.json({ status: 'ok', uptime: process.uptime() }));

router.use('/auth', authRoutes);

router.get('/board', requireAuth, asyncHandler(getBoard));
router.get('/summary', requireAuth, asyncHandler(getSummary));
router.use('/lists', requireAuth, listRoutes);
router.use('/cards', requireAuth, cardRoutes);

export default router;
