import { timingSafeEqual } from 'node:crypto';

export default async function handler(request) {
  if (request.method !== 'POST') return new Response(null, { status: 405 });

  const { GEMINI_RELAY_SECRET: secret, GEMINI_API_KEY: apiKey } = process.env;
  if (!secret || !apiKey) return new Response(null, { status: 503 });

  const expected = Buffer.from(`Bearer ${secret}`);
  const presented = Buffer.from(request.headers.get('authorization') || '');
  if (expected.length !== presented.length || !timingSafeEqual(expected, presented)) {
    return new Response(null, { status: 401 });
  }

  const model = request.headers.get('x-gemini-model') || '';
  if (!/^gemini-[a-z0-9.-]{1,80}$/.test(model)) return new Response(null, { status: 400 });

  const body = await request.arrayBuffer();
  if (body.byteLength > 32 * 1024) return new Response(null, { status: 413 });

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
      body,
      redirect: 'error',
      signal: AbortSignal.timeout(17000),
    },
  ).catch((error) => Response.json(null, {
    status: error?.name === 'TimeoutError' ? 504 : 502,
  }));

  return new Response(response.body, {
    status: response.status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  });
}
