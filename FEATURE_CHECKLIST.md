# Feature Checklist

## Frontend

- [x] Cinematic studio entrance with skip and persisted preference
- [x] Interactive hero lamp (drag, click and keyboard) with synthesised ambient room tone
- [x] Dark / light theme with system preference, persistence and View Transitions reveal
- [x] Hero portrait, availability, primary calls to action
- [x] About section with verified education and experience summary
- [x] Skills explorer with clickable constellation map, category filters and evidence links
- [x] Exactly four projects in fixed order: FrameNex AI, PrepNexx, Khushi Kirana, VivaMate AI
- [x] Dedicated case-study page per project
- [x] Honest project visuals (identity cards; no fabricated screenshots)
- [x] Experience accordion with verified responsibilities
- [x] Education section with verified qualifications
- [x] Coding profiles with live GitHub API data and honest unavailable states
- [x] Safe developer terminal with allowlisted commands
- [x] AI assistant UI with grounded API call and static FAQ fallback
- [x] Resume view, download, and anonymised download tracking
- [x] Contact form with inline validation, honeypot, and honest sent/skipped/failed delivery states
- [x] Command palette (`⌘K` / `Ctrl+K`) with focus trap and focus restoration
- [x] Quick navigation dock that appears after scrolling
- [x] Scroll progress and custom cursor (disabled for reduced motion / touch)
- [x] Footer with verified links and replay-intro control
- [x] Privacy notice describing anonymised analytics
- [x] Recruiter mode at `/recruiter` with print styles
- [x] Admin dashboard UI at `/admin`
- [x] 404 route
- [x] SEO metadata, Open Graph, Twitter card, JSON-LD Person schema
- [x] `robots.txt`, `sitemap.xml`, custom favicon
- [x] Responsive layouts and reduced-motion support

## Backend

- [x] Environment validation with production guards
- [x] MongoDB connection with retry and graceful degradation
- [x] Models: Admin, Message, Project, SiteContent, AnalyticsEvent
- [x] Health endpoint reporting database and integration status honestly
- [x] Public portfolio content endpoint with static fallback
- [x] Contact endpoint with validation, honeypot, duplicate suppression, device category
- [x] Email notification via Resend or SMTP with stored delivery status
- [x] Admin login, logout, session check, password change
- [x] JWT in HttpOnly cookie with token versioning and account lockout
- [x] Message list, search, read/archive, delete, reply, notification retry
- [x] Project list and field updates
- [x] Project image upload
- [x] Site content updates
- [x] Resume PDF upload
- [x] Anonymised analytics aggregation
- [x] AI assistant endpoint grounded in public content
- [x] Rate limiting per route group
- [x] CORS allowlist and same-origin guard
- [x] Helmet security headers
- [x] Zod request validation
- [x] Upload MIME and signature validation
- [x] Local, MongoDB, Cloudinary and S3 storage drivers
- [x] Seed script (idempotent, preserves admin edits)
- [x] Create-admin script (no hardcoded credentials)
- [x] Automated tests (32 passing: unit, API and MongoDB in-memory integration)

## Deployment and documentation

- [x] `.env.example` for frontend and backend
- [x] Netlify SPA build, `/api` and `/uploads` proxy, cache and security headers
- [x] Render blueprint (`render.yaml`)
- [x] API documentation
- [x] Deployment guide
- [x] Security documentation
- [x] Test report
- [x] Updated README
- [x] Final acceptance report with exact verified counts
- [x] Playwright browser audit (15 passing) and dependency audit (0 vulnerabilities)

## Pending external setup (requires owner action)

- [x] Create MongoDB Atlas cluster and set `MONGODB_URI` (live connection and read/write verified)
- [x] Set a strong production `JWT_SECRET` in `server/.env`
- [x] Run `npm run create-admin` and verify admin authentication
- [ ] Deploy Render, replace the Netlify API proxy placeholder, and deploy the frontend
- [x] Configure Resend for contact notifications (live delivery verified)
- [x] Configure Gemini for the AI assistant (live grounded answers verified)
- [x] Configure durable media storage and run `npm run storage:check` (MongoDB fallback verified; Cloudinary restricted)
- [ ] Approve final commit, push and deployment
