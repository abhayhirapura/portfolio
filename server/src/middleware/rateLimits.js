import rateLimit from 'express-rate-limit';
import { config } from '../config/env.js';

const base = {
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  // Tests should not be affected by shared state.
  skip: () => config.isTest,
  message: { message: 'Too many requests. Please slow down.', code: 'RATE_LIMITED' },
};

export const apiLimiter = rateLimit({
  ...base,
  windowMs: 60 * 1000,
  limit: 120,
});

export const contactLimiter = rateLimit({
  ...base,
  windowMs: 15 * 60 * 1000,
  limit: 5,
});

export const loginLimiter = rateLimit({
  ...base,
  windowMs: 15 * 60 * 1000,
  limit: 10,
});

export const assistantLimiter = rateLimit({
  ...base,
  windowMs: 60 * 1000,
  limit: 8,
});

export const analyticsLimiter = rateLimit({
  ...base,
  windowMs: 60 * 1000,
  limit: 60,
});
