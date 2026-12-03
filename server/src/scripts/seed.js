import { connectDatabase, disconnectDatabase } from '../config/db.js';
import { defaultContent, defaultProjects } from '../config/defaultContent.js';
import { Project } from '../models/Project.js';
import { SiteContent } from '../models/SiteContent.js';
import { logger } from '../utils/logger.js';

async function main() {
  const connected = await connectDatabase();
  if (!connected) {
    console.error('Cannot seed without a database connection. Set MONGODB_URI.');
    process.exit(1);
  }

  const existingContent = await SiteContent.findOne({ key: 'main' });
  if (!existingContent) {
    await SiteContent.create({ key: 'main', content: defaultContent, version: 1 });
    logger.info('Seeded default site content');
  } else {
    logger.info('Site content already exists; leaving admin edits intact');
  }

  for (const project of defaultProjects) {
    const result = await Project.updateOne(
      { slug: project.slug },
      { $setOnInsert: project },
      { upsert: true },
    );
    if (result.upsertedCount) logger.info('Seeded project', { slug: project.slug });
  }

  await Project.updateOne(
    { slug: 'khushi-kirana' },
    { $set: { githubUrl: 'https://github.com/abhayhirapura/khushi-kirana' } },
  );

  await Project.syncIndexes();
  await SiteContent.syncIndexes();

  logger.info('Seed complete');
  await disconnectDatabase();
  process.exit(0);
}

main().catch(async (error) => {
  logger.safeError('Seed failed', error);
  await disconnectDatabase();
  process.exit(1);
});
