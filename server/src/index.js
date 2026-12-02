import { app } from './app.js';
import { config } from './config/env.js';
import { connectDatabase, disconnectDatabase } from './config/db.js';
import { logger } from './utils/logger.js';

const server = app.listen(config.PORT, () => {
  logger.info('Portfolio API listening', {
    port: config.PORT,
    environment: config.NODE_ENV,
    storage: config.STORAGE_DRIVER,
  });
});

connectDatabase().then((connected) => {
  if (!connected) {
    logger.warn('Starting without a database connection. Database routes return 503 until it is available.');
  }
});

async function shutdown(signal) {
  logger.info(`Received ${signal}, shutting down`);
  server.close(async () => {
    await disconnectDatabase();
    process.exit(0);
  });
  setTimeout(() => process.exit(1), 10000).unref();
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
process.on('unhandledRejection', (reason) => {
  logger.safeError('Unhandled rejection', reason);
});
process.on('uncaughtException', (error) => {
  logger.safeError('Uncaught exception', error);
  process.exit(1);
});
