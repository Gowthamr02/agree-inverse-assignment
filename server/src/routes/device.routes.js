import { Router } from 'express';
import { listDevices } from '../controllers/device.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';

const router = Router();

// All device routes require a valid JWT.
router.get('/', requireAuth, listDevices);

export default router;
