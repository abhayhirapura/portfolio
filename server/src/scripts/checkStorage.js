import { config } from '../config/env.js';
import { saveUpload, deleteUpload } from '../services/storage.js';

const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAusB9Y9ZlS8AAAAASUVORK5CYII=',
  'base64',
);

async function checkPublicUrl(url) {
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const response = await fetch(url, { method: 'HEAD', signal: AbortSignal.timeout(10000) });
    if (response.ok) return response.status;
    await new Promise((resolve) => setTimeout(resolve, 1000));
  }
  throw new Error('Public URL was not reachable');
}

async function checkStoredBytes(saved) {
  if (saved.provider !== 'mongo') return null;
  const { MediaAsset } = await import('../models/MediaAsset.js');
  const asset = await MediaAsset.findById(saved.key).select('+data');
  if (!asset?.data?.equals(PNG)) throw new Error('MongoDB media retrieval did not match the uploaded bytes.');
  return 'MongoDB media retrieval passed.';
}

async function main() {
  if (!['s3', 'cloudinary', 'mongo'].includes(config.STORAGE_DRIVER)) {
    console.error('STORAGE_DRIVER must be set to s3, cloudinary or mongo for the storage check.');
    process.exit(1);
  }

  let disconnectDatabase;
  if (config.STORAGE_DRIVER === 'mongo') {
    const db = await import('../config/db.js');
    disconnectDatabase = db.disconnectDatabase;
    if (!(await db.connectDatabase())) {
      console.error('MongoDB connection failed.');
      process.exit(1);
    }
  }

  let saved;
  try {
    saved = await saveUpload(
      { buffer: PNG, mimetype: 'image/png', size: PNG.length },
      `verification-${Date.now()}`,
    );
    const mongoCheck = await checkStoredBytes(saved);
    if (mongoCheck) {
      console.log(`Storage upload passed via ${saved.provider} (${saved.size} bytes).`);
      console.log(mongoCheck);
      console.log(`Public path: ${saved.url}`);
    } else {
      const status = await checkPublicUrl(saved.url);
      console.log(`Storage upload passed via ${saved.provider} (${saved.size} bytes).`);
      console.log(`Public URL response: ${status}.`);
    }
  } finally {
    if (saved) {
      const deleted = await deleteUpload(saved);
      console.log(`Verification object deleted: ${deleted}.`);
    }
    if (disconnectDatabase) await disconnectDatabase();
  }
}

main().catch((error) => {
  console.error(`Storage check failed: ${error.message}`);
  process.exit(1);
});
