import { Router } from 'express';
import { ask } from '../controllers/assistantController.js';
import { validate } from '../middleware/validate.js';
import { requireDb } from '../middleware/requireDb.js';
import { assistantLimiter } from '../middleware/rateLimits.js';
import { assistantSchema } from '../validation/schemas.js';

const router = Router();

router.post('/ask', requireDb, assistantLimiter, validate(assistantSchema), ask);

export default router;
