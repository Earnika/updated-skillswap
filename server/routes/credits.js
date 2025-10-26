import express from 'express';
import {
  earnCredits,
  spendCredits,
  refundCredits,
  giveBonusCredits,
  getTransactionHistory,
  getCreditBalance,
  getCreditStats
} from '../controllers/creditController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// All routes require authentication
router.use(protect);

// Get current balance
router.get('/balance', getCreditBalance);

// Get transaction history
router.get('/transactions', getTransactionHistory);

// Get credit statistics
router.get('/stats', getCreditStats);

// Earn credits
router.post('/earn', earnCredits);

// Spend credits
router.post('/spend', spendCredits);

// Refund credits
router.post('/refund', refundCredits);

// Give bonus credits (admin only - add admin middleware if needed)
router.post('/bonus', giveBonusCredits);

export default router;
