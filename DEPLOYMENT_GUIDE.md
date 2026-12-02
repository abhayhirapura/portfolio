# Deployment Guide

This guide assumes the existing Netlify site (`https://apsrr.netlify.app`) and repository remain the source of truth. Nothing in this guide has been executed against production; it documents the required owner steps.

## 1. Prerequisites

- MongoDB Atlas account (free tier is sufficient for a portfolio)
- Render account (free web service is sufficient with MongoDB media storage)
- Existing Netlify site for `apsrr.netlify.app`
- Optional: Resend account, Google AI Studio key, Cloudinary account; MongoDB media storage needs no extra service

## 2. MongoDB Atlas (free M0)

Use these exact values for the production database:

| Setting | Value |
| --- | --- |
| Atlas project | `APSR Portfolio` |
| Cluster name | `apsr-portfolio-prod` |
| Cluster tier | `M0` / Free |
| Provider / region | AWS / `ap-southeast-1` (Singapore), matching the planned Render Singapore service |
| Database name | `apsr_portfolio` |
| Database user | `apsr_app` |
| User privilege | `readWrite` on `apsr_portfolio` only |
| Local operator IP | Your current IP address |
| Render access | `0.0.0.0/0` initially, with a strong unique password |

1. Create an account or sign in: <https://www.mongodb.com/cloud/atlas/register> or <https://cloud.mongodb.com/>.
2. Create a project named `APSR Portfolio`.
3. Deploy a database: choose **M0 Free**, AWS, Singapore (`ap-southeast-1`), and name it `apsr-portfolio-prod`.
4. Open **Database Access** → **Add New Database User**:
   - Authentication: Password.
   - Username: `apsr_app`.
   - Generate a new 32+ character password containing only letters and numbers (avoid `@ : / ? # % &` unless you URL-encode them).
   - Privilege: `readWrite` on database `apsr_portfolio`. Do not reuse `LocalStudio2026!` or any local test credential.
5. Open **Network Access**:
   - Add your current IP with **Add Current IP Address** for local seeding/admin operations.
   - Add `0.0.0.0/0` with the comment `Render free-tier egress` for the API. Free Render services do not provide a fixed outbound IP; restrict this later if Render supplies static egress ranges.
6. Wait until both the database user and IP entries show **Active**.
7. Open your cluster → **Connect** → **Drivers** → **Node.js** (driver 6.x or later). Copy the SRV connection string.
8. Insert the database name before the query string and replace the password placeholder:
   `mongodb+srv://apsr_app:YOUR_PASSWORD@apsr-portfolio-prod.xxxxx.mongodb.net/apsr_portfolio?retryWrites=true&w=majority&appName=apsr-portfolio`
   The `xxxxx` hostname comes from your Atlas cluster; do not invent it.

Create `server/.env` from the template and set `MONGODB_URI` to the string above. Keep this file out of Git.

<https://www.mongodb.com/docs/atlas/getting-started/>  
<https://www.mongodb.com/docs/atlas/security-add-mongodb-users/>  
<https://www.mongodb.com/docs/atlas/security/add-ip-address-to-list/>  
<https://www.mongodb.com/docs/atlas/driver-connection/>

Verify connectivity without changing data:

```bash
cd server
npm run db:check
```

Expected output includes `Database check passed.`, `Database: apsr_portfolio`, and a ping time. Do not continue until this passes.

## 2b. Contact email notifications (Resend free tier)

The API uses Resend's HTTPS API, not SMTP. This is required because Render blocks common SMTP ports on Free web services.

1. Create or sign in to Resend: <https://resend.com/signup>.
2. Use the inbox that should receive contact notifications as the Resend account email. Without a verified domain, Resend only delivers from `onboarding@resend.dev` to that account email.
3. Create a **Sending access** API key: <https://resend.com/api-keys>. Name it `apsr-portfolio-render` and copy it once.
4. For a domain-backed sender, add and verify the domain at <https://resend.com/domains>, then use an address such as `APSR Studio <notifications@your-domain.com>`.
5. Set these values in `server/.env`:

| Variable | No-domain test setup | Verified-domain production setup |
| --- | --- | --- |
| `RESEND_API_KEY` | `re_...` sending key | `re_...` sending key |
| `EMAIL_FROM` | `APSR Studio <onboarding@resend.dev>` | `APSR Studio <notifications@your-domain.com>` |
| `EMAIL_TO` | The Resend account email | The inbox that should receive leads |

6. Verify the pipeline without touching the contact form:

```bash
cd server
npm run email:check
```

Expected: `Email check passed via resend.`  
If the result is `403` while using `onboarding@resend.dev`, the recipient is not the Resend account email, or the domain is not verified.

Free-plan limits: 3,000 emails/month and 100/day. The shared test sender cannot email arbitrary visitors, so admin replies to visitors require a verified domain. References:

<https://resend.com/docs/send-with-nodejs>  
<https://resend.com/docs/api-reference/emails/send-email>  
<https://resend.com/pricing>

## 2c. AI assistant (Gemini free tier)

The assistant sends only the verified public portfolio record and the visitor question. It does not send admin data, contact messages, analytics or credentials.

1. Open Google AI Studio and sign in with the Google account that should own the API key: <https://aistudio.google.com/>.
2. Create an API key: <https://aistudio.google.com/app/apikey>. Name it `apsr-portfolio-render`; do not reuse a local or personal key.
3. Set these values in `server/.env`:

```env
GEMINI_API_KEY=your_new_key
GEMINI_MODEL=gemini-3.5-flash-lite
```

4. Verify the model and grounded answer pipeline:

```bash
cd server
npm run ai:check
```

Expected: `AI check passed.` and `Grounded name match: true`.

Free-tier notes: limits are applied per Google Cloud project and shown in AI Studio; free-tier content may be used to improve Google products. The public portfolio record contains no private visitor data. References:

<https://ai.google.dev/gemini-api/docs/api-key>  
<https://ai.google.dev/gemini-api/docs/rate-limits>  
<https://ai.google.dev/gemini-api/docs/pricing>  
<https://ai.google.dev/gemini-api/docs/models>

## 2d. Persistent media storage (Cloudinary free tier)

Render's free filesystem is ephemeral. Cloudinary is the default production provider and its Free plan requires no credit card. Free plan: **25 monthly credits**, where 1 credit equals 1,000 transformations, 1 GB managed storage, or 1 GB image bandwidth.

Use a dedicated Cloudinary account for this portfolio and keep all uploads under the isolated `apsr-portfolio` folder. Do not point these credentials at another project's Cloudinary resources.

1. Create a free account (no credit card): <https://cloudinary.com/users/register_free>.
2. Open the Console and select the dedicated product environment: <https://console.cloudinary.com/>.
3. Copy the **Cloud name**, **API Key** and **API Secret** from the dashboard/API keys page.
4. Set these values in `server/.env`:

```env
STORAGE_DRIVER=cloudinary
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
CLOUDINARY_FOLDER=apsr-portfolio
MAX_UPLOAD_MB=8
```

5. Verify upload, public retrieval and deletion without keeping a test asset:

```bash
cd server
npm run storage:check
```

Expected: `Storage upload passed via cloudinary`, `Public URL response: 200`, and `Verification object deleted: true`.

Uploads are written under `apsr-portfolio/projects`, `apsr-portfolio/resume`, and the verification folder. Deletion is restricted to that configured folder. S3-compatible storage remains supported by setting `STORAGE_DRIVER=s3` and the `S3_*` variables.

### Troubleshooting: `403 Request forbidden due to missing permissions`

A `Media Library User` API key is **not sufficient by itself** for uploads or deletes. It needs a folder role, and folder roles for API keys can only be assigned programmatically through the Admin API, not from the Console.

For a dedicated portfolio Cloudinary account, the simplest safe fix is:

1. Open **Settings → API Keys** in the Cloudinary Console.
2. Find the key used by this app (the key value in `server/.env`).
3. Open the key's three-dot menu and choose **Assign Roles**.
4. Select **Master Admin**, save, and wait about a minute.
5. Re-run `cd server && npm run storage:check`.

This key can technically manage the whole product environment, so only use it on a Cloudinary account dedicated to this portfolio. The application itself still uploads only under `CLOUDINARY_FOLDER` and refuses to delete outside that folder. If the account contains Khushi Kirana or other project assets, create a separate free Cloudinary account for this portfolio instead of granting a broad key on the shared account.

If you must keep the API key as `Media Library User`, assign it the **Manager** folder role on `apsr-portfolio` programmatically via Cloudinary's Admin API; the Console cannot assign folder roles to API keys.

### MongoDB media fallback (current production setting)

If the shared Cloudinary environment cannot grant folder-level permissions, use the built-in MongoDB media driver. It requires no extra service or paid plan and stores admin uploads durably in the portfolio Atlas database:

```env
STORAGE_DRIVER=mongo
MAX_UPLOAD_MB=8
```

Uploads are served read-only at `/api/media/:id` through the API and Netlify proxy. `npm run storage:check` verifies Atlas storage, byte-for-byte retrieval and deletion. This is the current production fallback; Cloudinary and S3 remain supported.

References:

<https://cloudinary.com/documentation/upload_images>  
<https://cloudinary.com/documentation/image_upload_api_reference>  
<https://cloudinary.com/documentation/billing_and_plans>  
<https://cloudinary.com/pricing>

## 3. Local backend verification

```bash
cd server
cp .env.example .env
# Edit .env and set MONGODB_URI and JWT_SECRET
npm ci
npm run seed
ADMIN_EMAIL=you@example.com ADMIN_PASSWORD='a-long-random-password' npm run create-admin
npm run dev
```

Check `http://localhost:5001/api/health` and confirm `database: "connected"`.

Generate a JWT secret with:

```bash
openssl rand -hex 48
```

## 4. Render backend

1. Create a new **Blueprint** from the repository. Render reads `render.yaml`.
2. Confirm `rootDir` is `server`.
3. Set `MONGODB_URI` in the dashboard (it is marked `sync: false`).
4. Confirm `CLIENT_ORIGIN` is `https://apsrr.netlify.app`.
5. Add `RESEND_API_KEY` (or SMTP credentials) if email notifications are wanted.
6. Add `GEMINI_API_KEY` if the AI assistant should be live.
7. For durable uploads, use `STORAGE_DRIVER=mongo` (current fallback) or add Cloudinary credentials as described in section 2d. S3-compatible storage remains supported as an alternative.
8. Deploy and verify `https://<service>.onrender.com/api/health`.

### Seed and create the production admin

Run these from a trusted machine using the production connection string. Do not store the production URI in the repository.

```bash
cd server
MONGODB_URI='<production-uri>' npm run seed
ADMIN_EMAIL=you@example.com ADMIN_PASSWORD='<long-password>' MONGODB_URI='<production-uri>' npm run create-admin
```

Prefer Render's shell for `create-admin` so the password does not appear in local shell history. Remove `ADMIN_EMAIL` / `ADMIN_PASSWORD` from the deployed service after setup.

## 5. Netlify frontend

1. In `netlify.toml`, replace `https://apsr-portfolio-api.onrender.com` with the actual Render service URL.
2. Leave `VITE_API_URL` empty so the browser uses the same-origin `/api` proxy. This keeps the admin cookie first-party.
3. Build command: `npm run build`; publish directory: `dist` (already configured).
4. Deploy the site. Do not create a new Netlify site or change the domain.

If you intentionally bypass the proxy and call Render directly, set `VITE_API_URL=https://<service>.onrender.com/api` and ensure `CLIENT_ORIGIN` matches the Netlify origin. Cookies are `SameSite=None; Secure` in production but may still be blocked by third-party cookie policies, so the proxy is preferred.

## 6. Post-deploy verification

```bash
curl -s https://<service>.onrender.com/api/health
curl -s https://apsrr.netlify.app/api/health
```

Then:

- Load `/`, `/recruiter`, `/privacy`, each project case study, and a missing route.
- Submit a contact message and confirm the stored message and email status.
- Sign in at `/admin`, review analytics, edit a project field, and sign out.
- Upload a test resume or image (if storage is configured) and confirm the public URL.
- Test the AI assistant with and without `GEMINI_API_KEY`.

## 7. Rollback

- Netlify keeps deploy history; publish the previous deploy if the frontend regresses.
- Render keeps deploy history; roll back the service to the previous image.
- Database changes are additive (seed uses `$setOnInsert`), so rolling back code does not delete content.

## 8. Safety notes

- Do not commit `.env`, credentials, or production connection strings.
- The free Render filesystem is ephemeral. Admin uploads use MongoDB media storage in production.
- No push or deploy has been performed by this implementation. Obtain explicit approval first.
