import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { MongoMemoryServer } from 'mongodb-memory-server';

let mongo;
let Project;
let migrateProjects;
let disconnectDatabase;

before(async () => {
  mongo = await MongoMemoryServer.create();
  process.env.NODE_ENV = 'test';
  process.env.MONGODB_URI = mongo.getUri('apsr_project_migration_test');
  process.env.JWT_SECRET = 'project-migration-test-secret-that-is-long-enough';
  const db = await import('../src/config/db.js');
  disconnectDatabase = db.disconnectDatabase;
  ({ Project } = await import('../src/models/Project.js'));
  ({ migrateProjects } = await import('../src/services/projectMigration.js'));
  assert.equal(await db.connectDatabase(), true);
});

after(async () => {
  await disconnectDatabase?.();
  await mongo?.stop();
});

test('project migration preserves the roster record and restores VivaMate separately', async () => {
  const roster = await Project.create({
    slug: 'vivamate-ai',
    name: 'RosterNex',
    category: 'AI-Powered Academic Viva Preparation Platform',
    tagline: 'A voice-first viva examiner that scores, adapts and coaches.',
    tech: ['React', 'Google Gemini'],
    liveUrl: 'https://viva-mate-ai-two.vercel.app/',
    githubUrl: 'https://github.com/abhayhirapura/RosterNex/',
    order: 4,
    published: true,
    screenshot: '/api/media/existing-image',
  });

  const result = await migrateProjects();
  assert.equal(result.vivaCreated, 1);

  const migratedRoster = await Project.findById(roster._id).lean();
  const viva = await Project.findOne({ slug: 'vivamate-ai' }).lean();
  assert.equal(migratedRoster.slug, 'rosternex');
  assert.equal(migratedRoster.name, 'RosterNex');
  assert.equal(migratedRoster.category, 'Smart Roster Management System');
  assert.equal(migratedRoster.screenshot, '/api/media/existing-image');
  assert.equal(viva.name, 'VivaMate AI');
  assert.equal(viva.category, 'AI-Powered Academic Viva Preparation Platform');
  assert.equal(viva.githubUrl, 'https://github.com/abhayhirapura/VivaMate-AI');
  assert.equal(await Project.countDocuments({}), 2);
});
