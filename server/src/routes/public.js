import { Router } from 'express';
import { getPortfolio } from '../controllers/publicController.js';
import { requireDb } from '../middleware/requireDb.js';

const router = Router();

router.get('/portfolio', requireDb, getPortfolio);

export default router;
