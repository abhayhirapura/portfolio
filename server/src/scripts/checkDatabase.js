import mongoose from 'mongoose';
import { config } from '../config/env.js';
import { connectDatabase, databaseStatus, disconnectDatabase } from '../config/db.js';

const COLLECTIONS = ['admins', 'sitecontents', 'projects', 'messages', 'analyticsevents'];

async function main() {
  if (!config.MONGODB_URI) {
    console.error('MONGODB_URI is not set. Add it to server/.env or the current environment.');
    process.exit(1);
  }

  const startedAt = Date.now();
  const connected = await connectDatabase();
  if (!connected) {
    console.error(`Database check failed (${databaseStatus()}).`);
    process.exit(1);
  }

  try {
    const db = mongoose.connection.db;
    await db.admin().command({ ping: 1 });
    const existing = new Set((await db.listCollections().toArray()).map((item) => item.name));
    const counts = {};
    for (const name of COLLECTIONS) {
      counts[name] = existing.has(name) ? await db.collection(name).estimatedDocumentCount() : 0;
    }

    console.log('Database check passed.');
    console.log(`Database: ${db.databaseName}`);
    console.log(`Ping: ${Date.now() - startedAt}ms`);
    for (const name of COLLECTIONS) console.log(`  ${name}: ${counts[name]} document(s)`);
  } finally {
    await disconnectDatabase();
  }
}

main().catch(async (error) => {
  console.error('Database check failed:', error.message);
  await disconnectDatabase().catch(() => {});
  process.exit(1);
});
