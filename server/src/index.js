import { app } from './app.js';
import { config } from './config/env.js';
import { connectDatabase, disconnectDatabase } from './config/db.js';
import { logger } from './utils/logger.js';
import { migrateProjects } from './services/projectMigration.js';

const server = app.listen(config.PORT, () => {
  logger.info('Portfolio API listening', {
    port: config.PORT,
    environment: config.NODE_ENV,
    storage: config.STORAGE_DRIVER,
  });
});

connectDatabase().then(async (connected) => {
  if (!connected) {
    logger.warn('Starting without a database connection. Database routes return 503 until it is available.');
    return;
  }
  const { Project } = await import('./models/Project.js');
  const khushi = await Project.updateOne(
    { slug: 'khushi-kirana', githubUrl: { $ne: 'https://github.com/abhayhirapura/khushi-kirana' } },
    { $set: { githubUrl: 'https://github.com/abhayhirapura/khushi-kirana' } },
  );
  if (khushi.modifiedCount) logger.info('Corrected Khushi Kirana repository URL');
  const projects = await migrateProjects();
  if (projects.rosterUpdated || projects.vivaCreated || projects.vivaUpdated) {
    logger.info('Migrated RosterNex and VivaMate AI project records', projects);
  }
}).catch((error) => {
  logger.safeError('Startup project migration failed', error);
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
