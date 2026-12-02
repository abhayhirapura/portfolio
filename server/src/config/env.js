import { config as loadEnv } from 'dotenv';
import { randomBytes } from 'node:crypto';
import { z } from 'zod';

if (process.env.NODE_ENV !== 'test') loadEnv();

const bool = (fallback) =>
  z
    .string()
    .optional()
    .transform((value) => (value === undefined ? fallback : value === 'true'));

const schema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(5001),
  MONGODB_URI: z.string().optional(),
  JWT_SECRET: z.string().optional(),
  CLIENT_ORIGIN: z.string().default('http://localhost:5173'),
  COOKIE_DOMAIN: z.string().optional(),
  ADMIN_EMAIL: z.string().email().optional(),
  ADMIN_PASSWORD: z.string().optional(),
  ADMIN_NAME: z.string().default('Studio Admin'),
  EMAIL_FROM: z.string().default('APSR Studio <onboarding@resend.dev>'),
  EMAIL_TO: z.string().default('chhotuhirapura@gmail.com'),
  RESEND_API_KEY: z.string().optional(),
  SMTP_HOST: z.string().optional(),
  SMTP_PORT: z.coerce.number().optional(),
  SMTP_USER: z.string().optional(),
  SMTP_PASS: z.string().optional(),
  SMTP_SECURE: bool(true),
  GEMINI_API_KEY: z.string().optional(),
  GEMINI_MODEL: z.string().default('gemini-3.5-flash-lite'),
  GEMINI_RELAY_URL: z.string().url().refine((value) => value.startsWith('https://')).optional(),
  GEMINI_RELAY_SECRET: z.string().min(32).optional(),
  STORAGE_DRIVER: z.enum(['local', 's3', 'cloudinary', 'mongo']).default('local'),
  UPLOAD_DIR: z.string().default('uploads'),
  PUBLIC_UPLOAD_BASE: z.string().optional(),
  S3_BUCKET: z.string().optional(),
  S3_REGION: z.string().optional(),
  S3_ENDPOINT: z.string().optional(),
  S3_ACCESS_KEY_ID: z.string().optional(),
  S3_SECRET_ACCESS_KEY: z.string().optional(),
  S3_PUBLIC_BASE: z.string().optional(),
  CLOUDINARY_CLOUD_NAME: z.string().optional(),
  CLOUDINARY_API_KEY: z.string().optional(),
  CLOUDINARY_API_SECRET: z.string().optional(),
  CLOUDINARY_FOLDER: z.string().default('apsr-portfolio'),
  MAX_UPLOAD_MB: z.coerce.number().default(8),
  TRUST_PROXY: bool(true),
});

const parsed = schema.safeParse(process.env);
if (!parsed.success) {
  console.error('[env] Invalid environment configuration');
  console.error(parsed.error.flatten().fieldErrors);
  process.exit(1);
}

const env = parsed.data;
const isProduction = env.NODE_ENV === 'production';

if (Boolean(env.GEMINI_RELAY_URL) !== Boolean(env.GEMINI_RELAY_SECRET)) {
  console.error('[env] GEMINI_RELAY_URL and GEMINI_RELAY_SECRET must be configured together.');
  process.exit(1);
}

let jwtSecret = env.JWT_SECRET;
if (!jwtSecret || jwtSecret.length < 32) {
  if (isProduction) {
    console.error('[env] JWT_SECRET must be set to a random string of at least 32 characters in production.');
    process.exit(1);
  }
  jwtSecret = randomBytes(48).toString('hex');
  console.warn('[env] JWT_SECRET missing or too short; using an ephemeral development secret.');
}

if (isProduction && !env.MONGODB_URI) {
  console.error('[env] MONGODB_URI is required in production.');
  process.exit(1);
}

if (isProduction && !/^mongodb(\+srv)?:\/\//.test(env.MONGODB_URI)) {
  console.error('[env] MONGODB_URI must be a valid MongoDB connection string in production.');
  process.exit(1);
}

if (isProduction && /(localhost|127\.0\.0\.1|apsr_portfolio_local)/i.test(env.MONGODB_URI)) {
  console.error('[env] MONGODB_URI must point to the production Atlas cluster, not a local database.');
  process.exit(1);
}

if (env.STORAGE_DRIVER === 's3') {
  if (!env.S3_BUCKET || !env.S3_REGION) {
    console.error('[env] STORAGE_DRIVER=s3 requires S3_BUCKET and S3_REGION.');
    process.exit(1);
  }
  if (!env.S3_ACCESS_KEY_ID || !env.S3_SECRET_ACCESS_KEY) {
    console.error('[env] STORAGE_DRIVER=s3 requires S3_ACCESS_KEY_ID and S3_SECRET_ACCESS_KEY.');
    process.exit(1);
  }
  if (env.S3_ENDPOINT && !env.S3_PUBLIC_BASE) {
    console.error('[env] S3-compatible providers require S3_PUBLIC_BASE for public media URLs.');
    process.exit(1);
  }
}

if (env.STORAGE_DRIVER === 'cloudinary') {
  if (!env.CLOUDINARY_CLOUD_NAME || !env.CLOUDINARY_API_KEY || !env.CLOUDINARY_API_SECRET) {
    console.error('[env] STORAGE_DRIVER=cloudinary requires CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET.');
    process.exit(1);
  }
  if (!/^[a-zA-Z0-9_-]+$/.test(env.CLOUDINARY_FOLDER || '')) {
    console.error('[env] CLOUDINARY_FOLDER must contain only letters, numbers, underscores or hyphens.');
    process.exit(1);
  }
}

export const config = {
  ...env,
  JWT_SECRET: jwtSecret,
  isProduction,
  isTest: env.NODE_ENV === 'test',
  allowedOrigins: env.CLIENT_ORIGIN.split(',').map((origin) => origin.trim()).filter(Boolean),
  cookieName: 'apsr_admin',
  sessionHours: 12,
};
