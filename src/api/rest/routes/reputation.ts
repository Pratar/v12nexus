// src/api/rest/routes/reputation.ts
import { Router } from 'express';
import { ReputationController } from '../controllers/ReputationController';
import { authMiddleware } from '../middleware/auth';
import { validationMiddleware } from '../middleware/validation';

const router = Router();
const reputationController = new ReputationController();

// Get user reputation
router.get('/:userId', authMiddleware, reputationController.getUserReputation);

// Calculate reputation
router.post('/calculate', authMiddleware, validationMiddleware, reputationController.calculateReputation);

// Get reputation history
router.get('/:userId/history', authMiddleware, reputationController.getReputationHistory);

// Get reputation metrics
router.get('/metrics/overview', authMiddleware, reputationController.getMetrics);

// Update contribution weights (admin only)
router.put('/weights', authMiddleware, reputationController.updateWeights);

export { router as reputationRoutes };
