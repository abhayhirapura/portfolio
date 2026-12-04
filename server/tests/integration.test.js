import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm, stat } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';

const ORIGIN = 'http://localhost:5173';
const ADMIN_EMAIL = 'admin@example.com';
const ADMIN_PASSWORD = 'StrongPass123!';
const uploadDir = await mkdtemp(path.join(os.tmpdir(), 'apsr-uploads-'));

let mongo;
let app;
let disconnectDatabase;
let Admin;
let AnalyticsEvent;
let Message;
let Project;
let adminAgent;
let secondAgent;
let projectId;

async function signIn(agent, password = ADMIN_PASSWORD) {
  return agent
    .post('/api/admin/login')
    .set('Origin', ORIGIN)
    .send({ email: ADMIN_EMAIL, password });
}

before(async () => {
  mongo = await MongoMemoryServer.create();
  process.env.NODE_ENV = 'test';
  process.env.MONGODB_URI = mongo.getUri('apsr_portfolio_test');
  process.env.JWT_SECRET = 'integration-test-secret-that-is-long-enough';
  process.env.CLIENT_ORIGIN = ORIGIN;
  process.env.UPLOAD_DIR = uploadDir;
  process.env.STORAGE_DRIVER = 'local';
  process.env.RESEND_API_KEY = '';
  process.env.SMTP_HOST = '';
  process.env.SMTP_USER = '';
  process.env.SMTP_PASS = '';
  process.env.GEMINI_API_KEY = '';

  const db = await import('../src/config/db.js');
  disconnectDatabase = db.disconnectDatabase;
  ({ app } = await import('../src/app.js'));
  ({ Admin } = await import('../src/models/Admin.js'));
  ({ AnalyticsEvent } = await import('../src/models/AnalyticsEvent.js'));
  ({ Message } = await import('../src/models/Message.js'));
  ({ Project } = await import('../src/models/Project.js'));

  const connected = await db.connectDatabase();
  assert.equal(connected, true);

  await Promise.all([
    Admin.deleteMany({}),
    AnalyticsEvent.deleteMany({}),
    Message.deleteMany({}),
    Project.deleteMany({}),
  ]);

  await Admin.create({
    email: ADMIN_EMAIL,
    name: 'Integration Admin',
    passwordHash: await Admin.hashPassword(ADMIN_PASSWORD),
  });

  adminAgent = request.agent(app);
  secondAgent = request.agent(app);
});

after(async () => {
  await disconnectDatabase?.();
  await mongo?.stop();
  await rm(uploadDir, { recursive: true, force: true });
});

test('public portfolio returns the five canonical projects from defaults', async () => {
  const response = await request(app).get('/api/portfolio');
  assert.equal(response.status, 200);
  assert.equal(response.body.content.projects.length, 5);
  assert.deepEqual(
    response.body.content.projects.map((project) => project.slug),
    ['framenex-ai', 'prepnexx', 'khushi-kirana', 'rosternex', 'vivamate-ai'],
  );
  assert.equal(response.body.content.personal.name, 'Abhay Pratap Singh Rajawat');
});

test('contact stores a message and reports skipped email notification honestly', async () => {
  const payload = {
    fullName: 'Recruiter Person',
    email: 'Recruiter@Example.com',
    subject: 'Internship opportunity',
    message: 'We would like to discuss a full-stack internship with Abhay.',
    company: 'Example Labs',
    reason: 'Internship opportunity',
  };

  const response = await request(app).post('/api/contact').send(payload);
  assert.equal(response.status, 201);
  assert.equal(response.body.ok, true);
  assert.match(response.body.id, /^[a-f0-9]{24}$/);
  assert.equal(response.body.notification.status, 'skipped');

  const stored = await Message.findOne({ email: 'recruiter@example.com' }).select('+fingerprint');
  assert.ok(stored);
  assert.equal(stored.notification.status, 'skipped');
  assert.match(stored.fingerprint, /^[a-f0-9]{64}$/);

  const duplicate = await request(app).post('/api/contact').send(payload);
  assert.equal(duplicate.status, 409);
  assert.equal(duplicate.body.code, 'DUPLICATE_MESSAGE');
});

test('analytics accepts a validated event and records it', async () => {
  const response = await request(app)
    .post('/api/analytics/events')
    .send({ type: 'page_view', path: '/', label: 'home' });
  assert.equal(response.status, 202);
  assert.equal(response.body.ok, true);
  assert.equal(await AnalyticsEvent.countDocuments({ type: 'page_view' }), 1);
});

test('AI assistant reports not configured instead of inventing an answer', async () => {
  const response = await request(app)
    .post('/api/assistant/ask')
    .send({ question: 'Which projects has Abhay shipped?' });
  assert.equal(response.status, 503);
  assert.equal(response.body.code, 'AI_NOT_CONFIGURED');
});

test('admin authentication rejects anonymous calls and accepts valid credentials', async () => {
  const anonymous = await request(app).get('/api/admin/messages');
  assert.equal(anonymous.status, 401);
  assert.equal(anonymous.body.code, 'UNAUTHENTICATED');

  const bad = await signIn(request.agent(app), 'WrongPassword123!');
  assert.equal(bad.status, 401);
  assert.equal(bad.body.code, 'INVALID_CREDENTIALS');

  const login = await signIn(adminAgent);
  assert.equal(login.status, 200);
  assert.equal(login.body.admin.email, ADMIN_EMAIL);
  assert.match(login.headers['set-cookie'][0], /apsr_admin=/);

  const me = await adminAgent.get('/api/admin/me');
  assert.equal(me.status, 200);
  assert.equal(me.body.admin.email, ADMIN_EMAIL);
});

test('admin can list, update, retry and delete messages', async () => {
  const list = await adminAgent.get('/api/admin/messages');
  assert.equal(list.status, 200);
  assert.equal(list.body.messages.length, 1);
  const messageId = list.body.messages[0]._id;

  const update = await adminAgent
    .patch(`/api/admin/messages/${messageId}`)
    .set('Origin', ORIGIN)
    .send({ read: true });
  assert.equal(update.status, 200);
  assert.equal(update.body.message.read, true);

  const retry = await adminAgent
    .post(`/api/admin/messages/${messageId}/retry-notification`)
    .set('Origin', ORIGIN);
  assert.equal(retry.status, 200);
  assert.equal(retry.body.notification.status, 'skipped');
  assert.equal(retry.body.notification.attempts, 2);

  const reply = await adminAgent
    .post(`/api/admin/messages/${messageId}/reply`)
    .set('Origin', ORIGIN)
    .send({ body: 'Thanks for reaching out. Email delivery is not configured in this test.' });
  assert.equal(reply.status, 502);
  assert.equal(reply.body.code, 'REPLY_FAILED');
  const withReply = await Message.findById(messageId);
  assert.equal(withReply.replies.length, 1);
  assert.equal(withReply.replies[0].status, 'failed');

  const deletion = await adminAgent
    .delete(`/api/admin/messages/${messageId}`)
    .set('Origin', ORIGIN);
  assert.equal(deletion.status, 200);
  assert.equal(await Message.countDocuments({}), 0);
});

test('admin project reads, updates and image uploads persist', async () => {
  const created = await adminAgent
    .post('/api/admin/projects')
    .set('Origin', ORIGIN)
    .send({
      name: 'Created Project',
      description: 'A project created through the protected admin API.',
      category: 'Test',
      tech: ['React', 'MongoDB'],
      githubUrl: 'https://github.com/example/created-project',
      featured: true,
      published: true,
      order: 1,
    });
  assert.equal(created.status, 201);
  assert.equal(created.body.project.slug, 'created-project');
  assert.equal(created.body.project.featured, true);
  assert.equal(created.body.project.tech[1], 'MongoDB');

  const publicCreated = await request(app).get('/api/portfolio');
  assert.ok(publicCreated.body.content.projects.some((item) => item.slug === 'created-project'));

  const project = await Project.create({
    slug: 'integration-project',
    name: 'Integration Project',
    category: 'Test',
    status: 'Live',
    order: 0,
    published: true,
    tech: ['Node.js'],
  });
  projectId = project._id.toString();

  const list = await adminAgent.get('/api/admin/projects');
  assert.equal(list.status, 200);
  assert.equal(list.body.projects.length, 2);

  const renamed = await adminAgent
    .patch(`/api/admin/projects/${projectId}`)
    .set('Origin', ORIGIN)
    .send({ name: 'Integration Project Renamed', slug: 'integration-project' });
  assert.equal(renamed.status, 200);
  assert.equal(renamed.body.project.name, 'Integration Project Renamed');
  assert.equal(renamed.body.project.slug, 'integration-project');

  const conflict = await adminAgent
    .patch(`/api/admin/projects/${projectId}`)
    .set('Origin', ORIGIN)
    .send({ slug: 'created-project' });
  assert.equal(conflict.status, 409);
  assert.equal(conflict.body.code, 'SLUG_EXISTS');

  const update = await adminAgent
    .patch(`/api/admin/projects/${projectId}`)
    .set('Origin', ORIGIN)
    .send({ tagline: 'Updated by the integration suite' });
  assert.equal(update.status, 200);
  assert.equal(update.body.project.tagline, 'Updated by the integration suite');

  const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  const upload = await adminAgent
    .post(`/api/admin/projects/${projectId}/image`)
    .set('Origin', ORIGIN)
    .attach('file', png, { filename: 'project.png', contentType: 'image/png' });
  assert.equal(upload.status, 200);
  assert.match(upload.body.url, /^\/uploads\/projects\/.+\.png$/);
  const savedPath = path.join(uploadDir, upload.body.url.replace('/uploads/', ''));
  assert.ok((await stat(savedPath)).size > 0);

  const deletion = await adminAgent
    .delete(`/api/admin/projects/${projectId}`)
    .set('Origin', ORIGIN);
  assert.equal(deletion.status, 200);
  assert.equal(await Project.exists({ _id: projectId }), null);
});

test('resume upload validates PDF signature and stores a local URL', async () => {
  const pdf = Buffer.from('%PDF-1.4\n1 0 obj\n<<>>\nendobj\ntrailer\n<<>>\n%%EOF\n');
  const upload = await adminAgent
    .post('/api/admin/resume')
    .set('Origin', ORIGIN)
    .attach('file', pdf, { filename: 'resume.pdf', contentType: 'application/pdf' });
  assert.equal(upload.status, 200);
  assert.match(upload.body.url, /^\/uploads\/resume\/.+\.pdf$/);
  assert.equal(upload.body.size, pdf.length);

  const invalid = await adminAgent
    .post('/api/admin/resume')
    .set('Origin', ORIGIN)
    .attach('file', Buffer.from('not a pdf'), { filename: 'resume.pdf', contentType: 'application/pdf' });
  assert.equal(invalid.status, 415);
  assert.equal(invalid.body.code, 'SIGNATURE_MISMATCH');
});

test('password change keeps the current session and invalidates the other session', async () => {
  const secondLogin = await signIn(secondAgent);
  assert.equal(secondLogin.status, 200);

  const changed = await adminAgent
    .post('/api/admin/password')
    .set('Origin', ORIGIN)
    .send({ currentPassword: ADMIN_PASSWORD, newPassword: 'NewStrongPass456!' });
  assert.equal(changed.status, 200);

  const current = await adminAgent.get('/api/admin/me');
  assert.equal(current.status, 200);

  const stale = await secondAgent.get('/api/admin/me');
  assert.equal(stale.status, 401);
  assert.equal(stale.body.code, 'SESSION_INVALID');

  const relogin = await signIn(secondAgent, 'NewStrongPass456!');
  assert.equal(relogin.status, 200);
});

test('admin mutations reject a disallowed origin', async () => {
  const response = await adminAgent
    .patch(`/api/admin/projects/${projectId}`)
    .set('Origin', 'https://evil.example')
    .send({ tagline: 'Should not be written' });
  assert.equal(response.status, 403);
  assert.equal(response.body.code, 'ORIGIN_BLOCKED');
});
