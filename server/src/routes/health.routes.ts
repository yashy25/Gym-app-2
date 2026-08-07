import { Router } from 'express';
import multer from 'multer';
import { requireAuth } from '../middleware/auth';
import { setConnection, getStatus, importData } from '../controllers/health.controller';

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 25 * 1024 * 1024 } });

const router = Router();

router.use(requireAuth);
router.get('/apple/status', getStatus);
router.post('/apple/connect', setConnection);
router.post('/apple/import', upload.single('file'), importData);

export default router;
