import test from 'node:test';
import assert from 'node:assert/strict';
import { contactSchema, analyticsSchema, assistantSchema, projectUpdateSchema } from '../src/validation/schemas.js';
import { deviceCategory, sanitizeText, escapeHtml } from '../src/utils/helpers.js';
import { validateFile } from '../src/services/storage.js';

test('contact schema rejects malformed email and short message', () => {
  const result = contactSchema.safeParse({
    fullName: 'A',
    email: 'not-an-email',
    subject: 'x',
    message: 'short',
  });
  assert.equal(result.success, false);
});

test('contact schema accepts a valid message and defaults optionals', () => {
  const result = contactSchema.safeParse({
    fullName: 'Recruiter Person',
    email: 'recruiter@example.com',
    subject: 'Internship opportunity',
    message: 'We would like to discuss a full-stack internship with Abhay.',
  });
  assert.equal(result.success, true);
  assert.equal(result.data.company, '');
  assert.equal(result.data.website, '');
});

test('analytics schema rejects unknown event types', () => {
  const result = analyticsSchema.safeParse({ type: 'arbitrary_exec' });
  assert.equal(result.success, false);
});

test('analytics schema accepts allowlisted event types', () => {
  const result = analyticsSchema.safeParse({ type: 'resume_download', label: 'resume' });
  assert.equal(result.success, true);
});

test('assistant schema enforces question length', () => {
  assert.equal(assistantSchema.safeParse({ question: 'a' }).success, false);
  assert.equal(assistantSchema.safeParse({ question: 'What is Abhay studying?' }).success, true);
});

test('project update schema normalises empty URLs to null', () => {
  const result = projectUpdateSchema.safeParse({ liveUrl: '', githubUrl: '' });
  assert.equal(result.success, true);
  assert.equal(result.data.liveUrl, null);
  assert.equal(result.data.githubUrl, null);
});

test('project update schema rejects javascript: URLs', () => {
  const result = projectUpdateSchema.safeParse({ liveUrl: 'javascript:alert(1)' });
  assert.equal(result.success, false);
});

test('project patches preserve omitted URLs and accept stored media paths', () => {
  assert.deepEqual(projectUpdateSchema.parse({ status: 'Live' }), { status: 'Live' });
  assert.deepEqual(projectUpdateSchema.parse({ screenshot: '/api/media/123' }), {
    screenshot: '/api/media/123',
  });
  assert.equal(projectUpdateSchema.safeParse({ screenshot: '//example.com/file.png' }).success, false);
});

test('device category classification', () => {
  assert.equal(deviceCategory('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0)'), 'mobile');
  assert.equal(deviceCategory('Mozilla/5.0 (iPad; CPU OS 17_0)'), 'tablet');
  assert.equal(deviceCategory('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)'), 'desktop');
  assert.equal(deviceCategory(''), 'unknown');
});

test('sanitizeText removes control characters', () => {
  assert.equal(sanitizeText('hello\u0000 world\u0007'), 'hello world');
});

test('escapeHtml neutralises markup', () => {
  assert.equal(escapeHtml('<script>alert(1)</script>'), '&lt;script&gt;alert(1)&lt;/script&gt;');
});

test('upload validation rejects content that does not match its mimetype', () => {
  assert.throws(
    () => validateFile({ mimetype: 'application/pdf', buffer: Buffer.from('not a pdf'), size: 9 }),
    /does not match/i,
  );
});

test('upload validation accepts a real PDF signature', () => {
  const buffer = Buffer.from('%PDF-1.7\nfake body');
  assert.doesNotThrow(() => validateFile({ mimetype: 'application/pdf', buffer, size: buffer.length }));
});
