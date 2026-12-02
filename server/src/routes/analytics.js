import { Router } from 'express';
import { trackEvent } from '../controllers/analyticsController.js';
import { validate } from '../middleware/validate.js';
import { requireDb } from '../middleware/requireDb.js';
import { analyticsLimiter } from '../middleware/rateLimits.js';
import { analyticsSchema } from '../validation/schemas.js';

const router = Router();

router.post('/events', requireDb, analyticsLimiter, validate(analyticsSchema), trackEvent);

export default router;
