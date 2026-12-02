import path from 'node:path';
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import compression from 'compression';
import mongoSanitize from 'express-mongo-sanitize';
import { config } from './config/env.js';
import { errorHandler, notFound } from './middleware/error.js';
import { ApiError } from './utils/helpers.js';
import { apiLimiter } from './middleware/rateLimits.js';
import healthRoutes from './routes/health.js';
import publicRoutes from './routes/public.js';
import contactRoutes from './routes/contact.js';
import analyticsRoutes from './routes/analytics.js';
import assistantRoutes from './routes/assistant.js';
import adminRoutes from './routes/admin.js';
import mediaRoutes from './routes/media.js';

export const app = express();

app.disable('x-powered-by');
if (config.TRUST_PROXY) app.set('trust proxy', 1);

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
  }),
);

app.use(
  cors({
    credentials: true,
    origin(origin, callback) {
      if (!origin) return callback(null, true);
      if (config.allowedOrigins.includes(origin)) return callback(null, true);
      return callback(new ApiError(403, 'Origin not allowed.', 'ORIGIN_BLOCKED'));
    },
  }),
);

app.use(express.json({ limit: '32kb' }));
app.use(express.urlencoded({ extended: false, limit: '32kb' }));
app.use(cookieParser());
app.use(
  mongoSanitize({
    replaceWith: '_',
    onSanitize: ({ req }) => {
      if (config.isProduction) {
        req.log?.warn?.('Sanitised potentially malicious keys');
      }
    },
  }),
);
app.use(compression());

if (config.STORAGE_DRIVER === 'local') {
  app.use(
    '/uploads',
    express.static(path.resolve(process.cwd(), config.UPLOAD_DIR), {
      maxAge: '7d',
      dotfiles: 'deny',
      index: false,
    }),
  );
}

app.use('/api', apiLimiter);
app.use('/api', healthRoutes);
app.use('/api', publicRoutes);
app.use('/api', contactRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/media', mediaRoutes);
app.use('/api/assistant', assistantRoutes);
app.use('/api/admin', adminRoutes);

app.use(notFound);
app.use(errorHandler);
