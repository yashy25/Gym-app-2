import { Router } from 'express';
import { requireAuth } from '../middleware/auth';
import { createLog, listLogs, deleteLog, getStats } from '../controllers/logs.controller';

const router = Router();

router.use(requireAuth);
router.post('/', createLog);
router.get('/', listLogs);
router.get('/stats', getStats);
router.delete('/:id', deleteLog);

export default router;
