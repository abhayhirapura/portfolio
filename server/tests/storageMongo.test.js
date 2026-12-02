import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';

const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAusB9Y9ZlS8AAAAASUVORK5CYII=',
  'base64',
);

let mongo;
let app;
let disconnectDatabase;
let saveUpload;
let deleteUpload;
let MediaAsset;

before(async () => {
  mongo = await MongoMemoryServer.create();
  process.env.NODE_ENV = 'test';
  process.env.MONGODB_URI = mongo.getUri('apsr_media_test');
  process.env.JWT_SECRET = 'integration-test-secret-that-is-long-enough';
  process.env.STORAGE_DRIVER = 'mongo';
  process.env.RESEND_API_KEY = '';
  process.env.GEMINI_API_KEY = '';

  const db = await import('../src/config/db.js');
  disconnectDatabase = db.disconnectDatabase;
  ({ app } = await import('../src/app.js'));
  ({ saveUpload, deleteUpload } = await import('../src/services/storage.js'));
  ({ MediaAsset } = await import('../src/models/MediaAsset.js'));
  assert.equal(await db.connectDatabase(), true);
});

after(async () => {
  await disconnectDatabase?.();
  await mongo?.stop();
});

test('MongoDB media driver stores, serves and deletes an uploaded asset', async () => {
  const saved = await saveUpload({ buffer: PNG, mimetype: 'image/png', size: PNG.length }, 'verification');
  assert.equal(saved.provider, 'mongo');
  assert.match(saved.url, /^\/api\/media\/[a-f0-9]{24}$/);

  const retrieved = await request(app).get(saved.url);
  assert.equal(retrieved.status, 200);
  assert.equal(retrieved.headers['content-type'], 'image/png');
  assert.equal(retrieved.headers['cache-control'], 'public, max-age=31536000, immutable');
  const stored = Buffer.isBuffer(retrieved.body) ? retrieved.body : Buffer.from(retrieved.text || '');
  assert.equal(stored.equals(PNG), true);

  assert.equal(await deleteUpload(saved), true);
  assert.equal(await MediaAsset.countDocuments(), 0);
  const missing = await request(app).get(saved.url);
  assert.equal(missing.status, 404);
});
