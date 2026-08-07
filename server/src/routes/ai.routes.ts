import { Router } from 'express';
import { requireAuth } from '../middleware/auth';
import { generatePlan } from '../controllers/ai.controller';

const router = Router();

router.use(requireAuth);
router.post('/generate-workout', generatePlan);

export default router;
