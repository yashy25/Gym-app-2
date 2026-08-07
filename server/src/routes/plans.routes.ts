import { Router } from 'express';
import { requireAuth } from '../middleware/auth';
import {
  createPlan,
  listPlans,
  getPlan,
  updatePlan,
  deletePlan,
  regenerateInvite,
  joinPlan,
  removeMember,
} from '../controllers/plans.controller';

const router = Router();

router.use(requireAuth);
router.post('/', createPlan);
router.get('/', listPlans);
router.post('/join', joinPlan);
router.get('/:id', getPlan);
router.put('/:id', updatePlan);
router.delete('/:id', deletePlan);
router.post('/:id/regenerate-invite', regenerateInvite);
router.delete('/:id/members/:userId', removeMember);

export default router;
