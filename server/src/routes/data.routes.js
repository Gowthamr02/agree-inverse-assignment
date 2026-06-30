import { Router } from 'express';
import { getLatest, getHistory } from '../controllers/data.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';

const router = Router();

router.get('/latest/:deviceId', requireAuth, getLatest);
router.get('/history/:deviceId', requireAuth, getHistory);

export default router;
