import { Router } from 'express';
import { requireAuth } from '../middleware/auth';
import { updateMe, findByEmail } from '../controllers/users.controller';

const router = Router();

router.use(requireAuth);
router.put('/me', updateMe);
router.get('/search', findByEmail);

export default router;
