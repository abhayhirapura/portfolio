# API Documentation

Base URL in production: `https://apsrr.netlify.app/api` (Netlify proxy) → Render service. `/uploads/*` is proxied the same way for local-driver uploads; Cloudinary is the default durable production provider, with S3-compatible storage also supported.
Base URL in development: `http://localhost:5001/api`.

All requests and responses use JSON except multipart uploads. Send `credentials: "include"` from the browser so the HttpOnly admin cookie is included.

## Authentication

- Cookie name: `apsr_admin` (HttpOnly, `SameSite=None; Secure` in production)
- JWT lifetime: 12 hours
- Claims: `sub` (admin id), `tv` (token version), `role`
- Password change increments `tokenVersion`, invalidating existing sessions
- Five failed logins lock the account for 15 minutes

Protected admin endpoints require a valid cookie. Unauthenticated requests receive `401`.

## Error format

```json
{ "message": "Human readable message", "code": "MACHINE_CODE" }
```

Validation errors (`422`):

```json
{
  "message": "Validation failed",
  "code": "VALIDATION_ERROR",
  "errors": [{ "path": ["email"], "message": "Invalid email" }]
}
```

Common codes: `VALIDATION_ERROR`, `UNAUTHENTICATED`, `SESSION_EXPIRED`, `SESSION_INVALID`, `INVALID_CREDENTIALS`, `ACCOUNT_LOCKED`, `NOT_FOUND`, `DATABASE_UNAVAILABLE`, `RATE_LIMITED`, `ORIGIN_BLOCKED`, `UNSUPPORTED_TYPE`, `SIGNATURE_MISMATCH`, `DUPLICATE_MESSAGE`, `AI_NOT_CONFIGURED`, `AI_TIMEOUT`, `AI_PROVIDER_ERROR`, `REPLY_FAILED`.

## Rate limits

| Scope | Window | Limit |
| --- | --- | --- |
| All `/api` | 1 minute | 120 |
| Contact | 15 minutes | 5 |
| Login | 15 minutes | 10 |
| Assistant | 1 minute | 8 |
| Analytics | 1 minute | 60 |

Rate limits are disabled in `NODE_ENV=test`.

## Public endpoints

### `GET /api/health`

Returns service, database, and integration status. Always HTTP 200; `status` is `ok` or `degraded`.

```json
{
  "status": "degraded",
  "service": "apsr-portfolio-api",
  "environment": "production",
  "database": "disconnected",
  "integrations": { "email": "not_configured", "ai": "not_configured", "storage": "local" },
  "uptimeSeconds": 42,
  "timestamp": "2026-12-02T00:00:00.000Z"
}
```

### `GET /api/portfolio`

Returns merged public content. Requires database availability (`503` otherwise; the frontend falls back to static content).

```json
{ "content": { "personal": {}, "projects": [], "experience": [], "education": [], "skills": [], "socials": [], "faqs": [] } }
```

### `POST /api/contact`

Body:

```json
{
  "fullName": "Recruiter Person",
  "email": "recruiter@example.com",
  "subject": "Internship opportunity",
  "message": "We would like to discuss a role with Abhay.",
  "company": "Optional",
  "reason": "Optional",
  "website": ""
}
```

- `fullName` 2–120 chars, valid `email`, `subject` 3–200, `message` 10–4000.
- `website` is a honeypot. If filled, the request returns `202` and stores nothing.
- Identical submissions within 10 minutes return `409 DUPLICATE_MESSAGE`.
- Email delivery status is stored; a missing provider does not fake success.

Success: `201 { "ok": true, "id": "...", "notification": { "status": "sent" | "skipped" | "failed" } }`. The frontend renders the exact delivery state; it never claims an email was sent when no provider is configured.

### `POST /api/analytics/events`

Body:

```json
{ "type": "project_view", "label": "framenex-ai", "path": "/projects/framenex-ai" }
```

Allowed types: `page_view`, `project_view`, `project_click`, `resume_view`, `resume_download`, `contact_submitted`, `recruiter_mode`.

No IP address, fingerprint, or personal identifier is stored. Success: `202 { "ok": true }`.

### `POST /api/assistant/ask`

Body: `{ "question": "What has Abhay built?" }` (2–500 chars).

Success:

```json
{ "answer": "...", "grounded": true, "disclaimer": "..." }
```

If Gemini is not configured: `503 AI_NOT_CONFIGURED`. The frontend shows static FAQs instead.

## Admin endpoints

### `POST /api/admin/login`

Body: `{ "email": "...", "password": "..." }`

Success: sets `apsr_admin` cookie and returns `{ "admin": { "id", "email", "name", "role", "lastLoginAt" } }`.

### `POST /api/admin/logout`

Clears the cookie. `{ "ok": true }`.

### `GET /api/admin/me`

Returns the current admin: `{ "admin": { ... } }`.

### `POST /api/admin/password`

Body: `{ "currentPassword": "...", "newPassword": "..." }` (new password ≥ 10 chars).
Rotates the hash, invalidates old sessions, and sets a new cookie.

### `GET /api/admin/messages?status=all&q=search`

`status`: `all` (non-archived), `unread`, or `archived`. `q` searches name, email, subject, and message. Maximum 200 results, newest first.

```json
{ "messages": [] }
```

### `PATCH /api/admin/messages/:id`

Body: `{ "read": true, "archived": false }` (both optional).

### `DELETE /api/admin/messages/:id`

Deletes a message.

### `POST /api/admin/messages/:id/reply`

Body: `{ "body": "..." }`. Sends an email through the configured provider. Returns `502 REPLY_FAILED` if delivery fails; the failed attempt is recorded on the message.

### `POST /api/admin/messages/:id/retry-notification`

Re-sends the new-message notification and updates its stored status.

### `GET /api/admin/projects`

Returns all projects, including unpublished, ordered by `order`: `{ "projects": [] }`.

### `PATCH /api/admin/projects/:id`

Editable fields: `name`, `category`, `status` (`Live` / `In Development` / `Archived`), `year`, `tagline`, `description`, `liveUrl`, `githubUrl`, `screenshot`, `order`, `published`.

URLs accept only `http`/`https`; empty strings become `null`.

### `POST /api/admin/projects/:id/image`

Multipart field: `file`. Accepts PNG, JPEG, or WebP up to `MAX_UPLOAD_MB`. The declared MIME type must match the file signature. Returns `{ "url": "...", "project": {} }`.

### `GET /api/admin/content`

Returns the merged public content: `{ "content": {} }`.

### `PATCH /api/admin/content`

Currently accepts `personal` and `features` patches; other content remains managed by seeded defaults.

### `POST /api/admin/resume`

Multipart field: `file`, PDF only. Validates the `%PDF-` signature, stores the file, and updates `personal.resumeUrl`. Returns `{ "url": "...", "size": 12345 }`.

### `GET /api/admin/analytics`

```json
{
  "totals": { "pageViews": 0, "projectViews": 0, "resumeDownloads": 0, "messages": 0, "unread": 0 },
  "breakdown": [{ "_id": "page_view", "count": 0 }],
  "popularProjects": [{ "_id": "framenex-ai", "count": 0 }],
  "trend": [{ "_id": "2026-12-01", "count": 0 }],
  "generatedAt": "2026-12-02T00:00:00.000Z"
}
```

## Uploads

- Local driver stores files under `UPLOAD_DIR` and serves them at `/uploads/...` (development only, or with a persistent disk).
- MongoDB driver stores files in the `mediaassets` collection and serves them at `/api/media/:id`; this is the current production fallback because the shared Cloudinary account cannot create folder roles.
- Cloudinary driver performs signed uploads, returns the secure CDN URL, and stores assets under `CLOUDINARY_FOLDER` (default `apsr-portfolio`).
- S3 driver uploads to `S3_BUCKET` and returns `S3_PUBLIC_BASE` (or the provider URL).
- Render free instances have ephemeral disks: use Cloudinary or S3 for admin uploads in production.
- Cloudinary deletion is restricted to assets inside the configured portfolio folder.
