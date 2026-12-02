import { Router } from 'express';
import { createMessage } from '../controllers/contactController.js';
import { validate } from '../middleware/validate.js';
import { requireDb } from '../middleware/requireDb.js';
import { contactLimiter } from '../middleware/rateLimits.js';
import { contactSchema } from '../validation/schemas.js';

const router = Router();

router.post('/contact', requireDb, contactLimiter, validate(contactSchema), createMessage);

export default router;
