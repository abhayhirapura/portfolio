import test from 'node:test';
import assert from 'node:assert/strict';

process.env.NODE_ENV = 'test';
process.env.STORAGE_DRIVER = 'cloudinary';
process.env.CLOUDINARY_CLOUD_NAME = 'test-cloud';
process.env.CLOUDINARY_API_KEY = 'test-key';
process.env.CLOUDINARY_API_SECRET = 'test-secret';
process.env.CLOUDINARY_FOLDER = 'apsr-portfolio';

const { saveUpload, deleteUpload } = await import('../src/services/storage.js');

const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAusB9Y9ZlS8AAAAASUVORK5CYII=',
  'base64',
);

test('Cloudinary deletion refuses assets outside the portfolio folder', async () => {
  await assert.rejects(
    () => deleteUpload({ provider: 'cloudinary', key: 'another-project/assets/photo.jpg', resourceType: 'image' }),
    (error) => error.code === 'STORAGE_SCOPE_BLOCKED',
  );
});

test('Cloudinary upload and deletion use signed provider endpoints', async () => {
  const originalFetch = globalThis.fetch;
  const calls = [];
  globalThis.fetch = async (url, options) => {
    calls.push({ url: String(url), body: options.body });
    if (String(url).endsWith('/image/upload')) {
      return new Response(
        JSON.stringify({
          secure_url: 'https://res.cloudinary.com/test-cloud/image/upload/v1/apsr-portfolio/projects/test.png',
          public_id: 'apsr-portfolio/projects/test',
          resource_type: 'image',
        }),
        { status: 200 },
      );
    }
    return new Response(JSON.stringify({ result: 'ok' }), { status: 200 });
  };

  try {
    const saved = await saveUpload({ buffer: PNG, mimetype: 'image/png', size: PNG.length }, 'projects');
    assert.equal(saved.provider, 'cloudinary');
    assert.match(saved.url, /^https:\/\/res\.cloudinary\.com\//);
    assert.equal(await deleteUpload(saved), true);
    assert.equal(calls.length, 2);
    assert.match(calls[0].url, /\/image\/upload$/);
    assert.ok(calls[0].body instanceof FormData);
    assert.equal(calls[0].body.get('api_key'), 'test-key');
    assert.ok(calls[0].body.get('signature'));
    assert.match(calls[1].url, /\/image\/destroy$/);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('Cloudinary failures expose safe HTTP details without credentials', async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () =>
    new Response(
      JSON.stringify({
        error: {
          message: 'Request forbidden due to missing permissions (actions=["create"]) test-key test-secret test-cloud',
        },
      }),
      { status: 403 },
    );

  try {
    await assert.rejects(
      () => saveUpload({ buffer: PNG, mimetype: 'image/png', size: PNG.length }, 'projects'),
      (error) => {
        assert.equal(error.status, 502);
        assert.match(error.message, /HTTP 403/);
        assert.match(error.message, /missing permissions/);
        assert.doesNotMatch(error.message, /test-key|test-secret|test-cloud/);
        return true;
      },
    );
  } finally {
    globalThis.fetch = originalFetch;
  }
});
