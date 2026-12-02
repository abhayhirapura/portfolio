import { Router } from 'express';
import { databaseStatus } from '../config/db.js';
import { aiConfigured } from '../services/ai.js';
import { emailConfigured } from '../services/email.js';
import { config } from '../config/env.js';

const router = Router();
const startedAt = Date.now();

router.get('/health', (req, res) => {
  const db = databaseStatus();
  const status = db === 'connected' ? 'ok' : 'degraded';
  res.status(200).json({
    status,
    service: 'apsr-portfolio-api',
    environment: config.NODE_ENV,
    database: db,
    integrations: {
      email: emailConfigured() ? 'configured' : 'not_configured',
      ai: aiConfigured() ? 'configured' : 'not_configured',
      storage: config.STORAGE_DRIVER,
    },
    uptimeSeconds: Math.round((Date.now() - startedAt) / 1000),
    timestamp: new Date().toISOString(),
  });
});

export default router;
