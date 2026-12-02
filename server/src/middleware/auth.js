import jwt from 'jsonwebtoken';
import { config } from '../config/env.js';
import { Admin } from '../models/Admin.js';
import { asyncHandler, ApiError } from '../utils/helpers.js';

export function signToken(admin) {
  return jwt.sign({ sub: admin._id.toString(), tv: admin.tokenVersion, role: admin.role }, config.JWT_SECRET, {
    expiresIn: `${config.sessionHours}h`,
    issuer: 'apsr-studio',
    audience: 'apsr-admin',
  });
}

const baseCookie = {
  httpOnly: true,
  secure: config.isProduction,
  sameSite: config.isProduction ? 'none' : 'lax',
  path: '/',
  maxAge: config.sessionHours * 60 * 60 * 1000,
  ...(config.COOKIE_DOMAIN ? { domain: config.COOKIE_DOMAIN } : {}),
};

export function setAuthCookie(res, token) {
  res.cookie(config.cookieName, token, baseCookie);
}

export function clearAuthCookie(res) {
  res.clearCookie(config.cookieName, { ...baseCookie, maxAge: undefined });
}

export const requireAuth = asyncHandler(async (req, res, next) => {
  const token = req.cookies?.[config.cookieName];
  if (!token) throw new ApiError(401, 'Authentication required.', 'UNAUTHENTICATED');

  let payload;
  try {
    payload = jwt.verify(token, config.JWT_SECRET, { issuer: 'apsr-studio', audience: 'apsr-admin' });
  } catch {
    clearAuthCookie(res);
    throw new ApiError(401, 'Session expired. Please sign in again.', 'SESSION_EXPIRED');
  }

  const admin = await Admin.findById(payload.sub).lean();
  if (!admin || admin.tokenVersion !== payload.tv) {
    clearAuthCookie(res);
    throw new ApiError(401, 'Session is no longer valid.', 'SESSION_INVALID');
  }

  req.admin = admin;
  next();
});
