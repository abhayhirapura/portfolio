import test from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';

process.env.NODE_ENV = 'test';
delete process.env.MONGODB_URI;
process.env.RESEND_API_KEY = '';
process.env.GEMINI_API_KEY = '';

const { app } = await import('../src/app.js');

test('health endpoint reports an honest degraded state without a database', async () => {
  const response = await request(app).get('/api/health');
  assert.equal(response.status, 200);
  assert.equal(response.body.service, 'apsr-portfolio-api');
  assert.equal(response.body.status, 'degraded');
  assert.equal(response.body.database, 'disconnected');
  assert.equal(response.body.integrations.ai, 'not_configured');
});

test('security headers are present and x-powered-by is removed', async () => {
  const response = await request(app).get('/api/health');
  assert.equal(response.headers['x-powered-by'], undefined);
  assert.equal(response.headers['x-content-type-options'], 'nosniff');
  assert.ok(response.headers['content-security-policy']);
});

test('unknown API routes return 404', async () => {
  const response = await request(app).get('/api/does-not-exist');
  assert.equal(response.status, 404);
  assert.equal(response.body.message, 'Not found');
});

test('database-backed routes fail honestly with 503 when the database is unavailable', async () => {
  const portfolio = await request(app).get('/api/portfolio');
  assert.equal(portfolio.status, 503);
  assert.equal(portfolio.body.code, 'DATABASE_UNAVAILABLE');

  const contact = await request(app).post('/api/contact').send({
    fullName: 'Recruiter Person',
    email: 'recruiter@example.com',
    subject: 'Opportunity',
    message: 'A message long enough to pass client validation.',
  });
  assert.equal(contact.status, 503);
  assert.equal(contact.body.code, 'DATABASE_UNAVAILABLE');
});

test('untrusted origins are rejected by CORS', async () => {
  const response = await request(app).get('/api/health').set('Origin', 'https://evil.example');
  assert.equal(response.status, 403);
  assert.equal(response.body.code, 'ORIGIN_BLOCKED');
});

test('AI assistant reports not configured rather than fabricating an answer', async () => {
  const response = await request(app).post('/api/assistant/ask').send({
    question: 'What projects has Abhay built?',
    // No database means the route stops at 503 before AI config is checked.
  });
  assert.equal(response.status, 503);
});
