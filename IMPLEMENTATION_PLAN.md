# Implementation Plan

## Goal

Rebuild the existing `abhayhirapura/portfolio` repository into a premium, cinematic, interactive full-stack developer portfolio without changing the live site identity, without inventing achievements, and without pushing or deploying until explicitly approved.

## Principles

1. **Honest content only.** No fabricated metrics, screenshots, clients, awards, or links. FrameNex AI has no public repository or live URL and is labelled *In Development*.
2. **Recruiter-first.** Every cinematic interaction has a static, printable fallback. The `/recruiter` route contains no required animation.
3. **Accessible by default.** Keyboard operability, skip link, visible focus, reduced-motion handling, semantic landmarks, and readable light/dark themes.
4. **Same-origin API.** The frontend talks to `/api`, proxied by Netlify to the Render service, so the HttpOnly admin cookie remains first-party.
5. **Safe failure.** Missing database, email, AI, or storage providers degrade honestly with clear messages instead of fake success.

## Phases

### Phase 1 — Research and audit (complete)

- Read the existing repository, assets, resume, live site, GitHub repositories, and deployed project URLs.
- Verified all four live project URLs return HTTP 200.
- Recorded verified technology stacks from public repositories.
- Identified the single genuine resume file: `public/Abhay_Updated_Resume.pdf`.

### Phase 2 — Frontend foundation (complete)

- React 19 + Vite 8 + Tailwind 3 + framer-motion + React Router 7.
- Centralised content in `shared/portfolioContent.js`, re-exported by `src/data/portfolio.js`.
- Design tokens, typography (Fraunces / Inter / JetBrains Mono), dark and light themes.
- Route structure: `/`, `/projects/:slug`, `/recruiter`, `/privacy`, `/admin`, 404.

### Phase 3 — Signature interactions (complete)

- Studio entrance with opening doors, skip control, and persisted preference.
- Interactive hero lamp with drag, click and keyboard support plus synthesised ambient room tone.
- Command palette (`⌘K` / `Ctrl+K`) with focus trap, scroll-revealed dock, scroll progress, custom cursor.
- Safe developer terminal with an allowlisted command set.
- Interactive skills constellation, experience accordion, project case studies.
- AI assistant UI with a static FAQ fallback when the API is unavailable.
- Contact form with validation, honeypot, and explicit sent/skipped/failed notification states.

### Phase 4 — Backend API (complete and integration-tested against in-memory MongoDB)

- Express 4, Mongoose 8, Zod validation, JWT + bcrypt authentication.
- Models: `Admin`, `Message`, `Project`, `SiteContent`, `AnalyticsEvent`.
- Routes: health, portfolio, contact, analytics, assistant, admin auth and management.
- Services: content merge, email (Resend or SMTP), AI (Gemini), storage (local or S3).
- Security middleware: Helmet, CORS allowlist, rate limits, same-origin guard, sanitisation, upload signature checks.

### Phase 5 — Verification and documentation (complete)

- `npm run build` and `npm run lint` pass.
- Backend test suite: 28 passing tests covering validation, URL safety, upload signatures, sanitisation, headers, CORS, honest 503 behaviour, authentication, contact storage, admin message/project operations, uploads, password rotation and in-memory MongoDB integration.
- Playwright browser suite: 14 passing tests across desktop, tablet and mobile routes, interactions, accessibility focus behaviour and print styles.
- Dependency audit: 0 vulnerabilities in the root and server workspaces.
- Deployment configuration for Netlify and Render.
- Documentation set: README, API, deployment, security, feature checklist, test report.

## Deliberate limitations

- No real project screenshots were supplied, so project visuals use honest identity cards.
- The backend has not been executed against a live MongoDB Atlas cluster in this environment; integration tests use `mongodb-memory-server`.
- Email, Gemini, and S3 integrations are implemented but unverified without credentials.
- Nothing is pushed to Git or deployed without approval.
