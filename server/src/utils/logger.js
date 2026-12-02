import { config } from '../config/env.js';

function log(level, message, meta) {
  const line = { level, message, at: new Date().toISOString() };
  if (meta) line.meta = meta;
  const output = JSON.stringify(line);
  if (level === 'error') console.error(output);
  else if (level === 'warn') console.warn(output);
  else console.log(output);
}

export const logger = {
  info: (message, meta) => log('info', message, meta),
  warn: (message, meta) => log('warn', message, meta),
  error: (message, meta) => log('error', message, meta),
  safeError: (message, error) =>
    log('error', message, {
      name: error?.name,
      // Avoid leaking secrets or connection strings into logs.
      message: config.isProduction ? 'internal error' : error?.message,
    }),
};
