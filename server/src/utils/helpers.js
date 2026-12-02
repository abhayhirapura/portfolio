export const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

export class ApiError extends Error {
  constructor(status, message, code) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

export function deviceCategory(userAgent = '') {
  const ua = userAgent.toLowerCase();
  if (/ipad|tablet|playbook|silk/.test(ua)) return 'tablet';
  if (/mobi|iphone|android|blackberry|phone/.test(ua)) return 'mobile';
  if (!ua) return 'unknown';
  return 'desktop';
}

export function escapeHtml(value = '') {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function sanitizeText(value = '') {
  let output = '';
  for (const character of String(value)) {
    const code = character.charCodeAt(0);
    const isControl =
      code === 0 ||
      (code >= 1 && code <= 8) ||
      code === 11 ||
      code === 12 ||
      (code >= 14 && code <= 31);
    if (!isControl) output += character;
  }
  return output.trim();
}

export function redact(value = '') {
  const text = String(value);
  if (text.length <= 6) return '***';
  return `${text.slice(0, 2)}***${text.slice(-2)}`;
}
