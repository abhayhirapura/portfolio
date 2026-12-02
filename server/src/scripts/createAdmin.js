import { connectDatabase, disconnectDatabase } from '../config/db.js';
import { Admin } from '../models/Admin.js';
import { logger } from '../utils/logger.js';

async function main() {
  const email = (process.env.ADMIN_EMAIL || process.argv[2] || '').toLowerCase().trim();
  const password = process.env.ADMIN_PASSWORD || process.argv[3] || '';
  const name = process.env.ADMIN_NAME || 'Studio Admin';

  if (!email || !password) {
    console.error('Usage (recommended):');
    console.error('  ADMIN_EMAIL=you@example.com ADMIN_PASSWORD="a-long-random-password" npm run create-admin --prefix server');
    console.error('Or: npm run create-admin --prefix server -- you@example.com "a-long-random-password"');
    process.exit(1);
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    console.error('ADMIN_EMAIL must be a valid email address.');
    process.exit(1);
  }
  if (password.length < 10) {
    console.error('ADMIN_PASSWORD must be at least 10 characters. Use a password manager.');
    process.exit(1);
  }

  const connected = await connectDatabase();
  if (!connected) {
    console.error('Cannot create an admin without a database connection. Set MONGODB_URI.');
    process.exit(1);
  }

  const passwordHash = await Admin.hashPassword(password);
  const existing = await Admin.findOne({ email });

  if (existing) {
    existing.passwordHash = passwordHash;
    existing.name = name;
    existing.tokenVersion += 1;
    existing.failedAttempts = 0;
    existing.lockedUntil = null;
    await existing.save();
    logger.info('Admin password rotated', { email });
  } else {
    await Admin.create({ email, name, passwordHash, role: 'admin' });
    logger.info('Admin account created', { email });
  }

  await disconnectDatabase();
  process.exit(0);
}

main().catch(async (error) => {
  logger.safeError('Admin setup failed', error);
  await disconnectDatabase();
  process.exit(1);
});
