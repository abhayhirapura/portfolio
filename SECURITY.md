# Security

## Threat model

The portfolio has a small public surface and a single privileged admin. Primary risks:

- Spam and abuse of the contact and AI endpoints
- Credential stuffing against the admin login
- Cross-site request forgery against admin mutations
- Stored XSS through user-supplied message content
- Malicious uploads
- Secret leakage through the repository or error responses
- Privacy violations from analytics

## Authentication

- Single admin account created by `npm run create-admin`; no default credentials in source.
- Passwords hashed with bcrypt (cost 12).
- JWT signed with HMAC-SHA256, 12-hour expiry, issuer/audience checks, and a `tokenVersion` claim.
- Password changes increment `tokenVersion`, immediately invalidating existing sessions.
- Five failed attempts trigger a 15-minute lock.
- The session cookie is `HttpOnly`, `Secure` in production, `SameSite=None` (required for cross-site deployment), and scoped to `/`.
- The frontend calls `/api` through Netlify so the cookie is first-party in normal operation.

## CSRF

- All admin state-changing routes use a same-origin guard that checks the `Origin` header against `CLIENT_ORIGIN`.
- CORS only allows configured origins and does not use wildcard credentials.
- Requests without an `Origin` header (non-browser clients) pass the same-origin middleware but still require a valid session cookie, which browsers will not attach cross-site.

## Input handling

- Zod schemas validate and normalise every request body.
- `express-mongo-sanitize` strips keys beginning with `$` or containing dots.
- URLs are restricted to `http` and `https`; `javascript:` and `data:` URLs are rejected.
- Text is trimmed and length-limited. Message text is HTML-escaped before being placed into notification emails.
- React escapes rendered content by default; the terminal uses an allowlisted command set and never executes input.

## Uploads

- Memory storage with Multer; single file; size limited by `MAX_UPLOAD_MB` (default 8 MB).
- MIME allowlist: PNG, JPEG, WebP, PDF.
- File signatures are checked against the declared MIME type (PDF `%PDF-`, PNG, JPEG, WebP headers).
- Random UUID filenames prevent path traversal and predictable URLs.
- The local upload directory is denied dotfiles and directory indexes.
- Production uses the MongoDB media driver because Render's free disk is ephemeral and the shared Cloudinary environment cannot grant folder-level API-key permissions. Media documents are served read-only from `/api/media/:id`; Cloudinary and S3 remain supported. Cloudinary deletion is scoped to the configured portfolio folder.

## Headers and transport

- Helmet sets CSP, `X-Content-Type-Options: nosniff`, frame protections, referrer policy, and HSTS when served over HTTPS.
- `x-powered-by` is disabled.
- Netlify adds `X-Content-Type-Options`, `Referrer-Policy`, and `Permissions-Policy` headers.
- CORS is restricted to `CLIENT_ORIGIN` (comma-separated allowlist supported).
- `TRUST_PROXY` is enabled so rate limits use the real client IP behind the proxy.

## Rate limiting

| Scope | Limit |
| --- | --- |
| All API | 120 requests / minute |
| Contact | 5 requests / 15 minutes |
| Login | 10 requests / 15 minutes |
| Assistant | 8 requests / minute |
| Analytics | 60 requests / minute |

Rate limits are disabled only in `NODE_ENV=test`.

## Privacy

- Analytics stores only event type, optional public label, path, coarse device category, and timestamp.
- No IP addresses, user agents, cookies, fingerprints, or personal identifiers are stored in analytics events.
- Contact messages are private and never exposed publicly.
- The privacy page describes this behaviour.

## Secrets

- Secrets live only in environment variables.
- `.env` files are gitignored; `.env.example` contains placeholders only.
- Production `JWT_SECRET` must be at least 32 characters; startup fails otherwise.
- Error responses never include stack traces in production.
- Logs redact common secret-like fields via the logger helper.

## Operational guidance

- Rotate `JWT_SECRET` to invalidate all sessions at once.
- Rotate the admin password if a device is lost; this also invalidates sessions.
- Keep MongoDB Atlas access lists narrow.
- Remove `ADMIN_EMAIL` and `ADMIN_PASSWORD` from deployed environment variables after creating the admin.
- Review `npm audit` periodically; update dependencies deliberately.
- Enable Render and Netlify two-factor authentication.

## Known limitations

- There is no multi-admin role model or audit log.
- There is no CAPTCHA; rate limits, a honeypot, and duplicate suppression mitigate spam.
- Email deliverability depends on the chosen provider and domain verification.
- The AI assistant is disabled unless configured and is instructed to answer only from public content.
