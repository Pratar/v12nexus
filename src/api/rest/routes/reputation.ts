// src/api/rest/routes/reputation.ts
import { Router } from 'express';
import { ReputationController } from '../controllers/ReputationController';
import { authMiddleware, authorizeMiddleware } from '../middleware/auth';
import { validationMiddleware } from '../middleware/validation';

const router = Router();
const reputationController = new ReputationController();

// Получить репутацию пользователя
router.get('/:userId', authMiddleware, reputationController.getUserReputation);

// Рассчитать репутацию
router.post('/calculate', authMiddleware, validationMiddleware, reputationController.calculateReputation);

// Получить историю репутации
router.get('/:userId/history', authMiddleware, reputationController.getReputationHistory);

// Получить метрики репутации
router.get('/metrics/overview', authMiddleware, reputationController.getMetrics);

// Обновить веса вкладов (только для администраторов)
router.put('/weights', authMiddleware, authorizeMiddleware('admin'), validationMiddleware, reputationController.updateWeights);

export { router as reputationRoutes };
