import { isDatabaseReady } from '../config/db.js';
import { ApiError } from '../utils/helpers.js';

export function requireDb(req, res, next) {
  if (!isDatabaseReady()) {
    return next(new ApiError(503, 'Database is not available.', 'DATABASE_UNAVAILABLE'));
  }
  next();
}
