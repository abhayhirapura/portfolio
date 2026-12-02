import { config } from '../config/env.js';
import { ApiError } from '../utils/helpers.js';

/**
 * Defence-in-depth CSRF protection for state-changing admin routes.
 * Auth cookies are SameSite=None in production because the API may be proxied
 * from Netlify, so we also verify the request origin against the allowlist.
 */
export function sameOrigin(req, res, next) {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();

  const origin = req.get('origin');
  const referer = req.get('referer');
  let source = origin || null;
  if (!source && referer) {
    try {
      source = new URL(referer).origin;
    } catch {
      source = null;
    }
  }

  if (!source) {
    // Same-origin requests may omit Origin; browsers that send Auth cookies
    // for cross-site requests include it. Allow non-browser tools only in dev.
    if (config.isProduction) throw new ApiError(403, 'Missing request origin.', 'CSRF_BLOCKED');
    return next();
  }

  if (!config.allowedOrigins.includes(source)) {
    throw new ApiError(403, 'Request origin is not allowed.', 'ORIGIN_BLOCKED');
  }
  next();
}
