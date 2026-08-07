import { Router } from 'express';
import { requireAuth } from '../middleware/auth';
import {
  addFoodEntry,
  listFoodEntries,
  deleteFoodEntry,
  addBurnedEntry,
  listBurnedEntries,
  deleteBurnedEntry,
  getSummary,
} from '../controllers/calories.controller';

const router = Router();

router.use(requireAuth);
router.get('/summary', getSummary);
router.post('/food', addFoodEntry);
router.get('/food', listFoodEntries);
router.delete('/food/:id', deleteFoodEntry);
router.post('/burned', addBurnedEntry);
router.get('/burned', listBurnedEntries);
router.delete('/burned/:id', deleteBurnedEntry);

export default router;
