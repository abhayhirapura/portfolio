# Test Report

Date: 2026-12-02

## Commands run and results

| Check | Command | Result |
| --- | --- | --- |
| Frontend lint | `npm run lint` | Pass |
| Frontend build | `npm run build` | Pass; Vite 8.4 production bundle |
| Playwright browser tests | `npx playwright test` | **15 passing, 0 failing** |
| Backend tests | `cd server && npm test` | **32 passing, 0 failing** |
| Root dependency audit | `npm audit` | **0 vulnerabilities** |
| Server dependency audit | `cd server && npm audit` | **0 vulnerabilities** |
| Backend syntax check | `cd server && npm run check` | Pass |
| Visual audit | Playwright browser captures | Screenshots at 1440×900, 1280×800, 1024×768, 768×1024, 390×844 and 360×800 in dark and light; no horizontal overflow |
| Lamp layout regression | Playwright | Shade, wire and cord remain above the portrait while pulled at 1440, 768, 390 and 360px |
| Final responsive audit | Playwright Chrome captures | 6 widths × 2 themes: no horizontal overflow, no page errors, lamp shade-to-photo clearance 114–115px |

## Browser coverage (Playwright, installed Chrome)

- Home, recruiter and case-study routes render with no horizontal overflow
- Tablet and mobile layouts do not overflow
- Studio entrance completes, toggles ambient room tone and can be replayed from the footer
- Skills constellation filters the stack and resets to all disciplines
- Hero lamp toggles by click and persists the preference
- Dark/light theme updates the root attribute and storage
- Command palette traps focus, filters, navigates, closes on Escape and restores focus
- Mobile navigation opens and closes with Escape
- Contact validation, honest skipped-email success state and backend-failure retry state
- Exactly four project case studies, honest external links, case-study navigation
- Admin page is private and offline-aware, sets `noindex`, and restores robots metadata on exit
- Authenticated admin message panel shows skipped email, retries notification and surfaces reply failure honestly
- Recruiter mode hides chrome for print

## Backend coverage (`node:test`, supertest, `mongodb-memory-server`)

The 32 tests include:

- Health endpoint and honest degraded state without MongoDB
- Security headers and `x-powered-by` removal
- Unknown route 404, database-unavailable 503, untrusted-origin 403
- Assistant not-configured behaviour without inventing an answer
- Contact validation, storage, duplicate suppression, skipped email status
- Analytics validation and persistence
- Admin login failure/success, anonymous rejection, cookie issuance
- Admin message list, read update, notification retry, failed reply recording, deletion
- Admin project list/update and image upload persistence
- Resume upload PDF signature validation and local URL storage
- Password rotation keeps the current cookie session and invalidates other sessions
- Same-origin guard rejects a disallowed origin
- Schema validation, URL safety, sanitisation, HTML escaping, upload signatures and Cloudinary folder-scope protection

## Live integration checks

| Integration | Result |
| --- | --- |
| MongoDB Atlas | Connected; admin authentication and public read/write verified; 1 admin, 1 content document, 4 projects, 0 messages/analytics |
| Resend | `npm run email:check` passed; contact notification delivered, stored, then cleaned up |
| Gemini | `npm run ai:check` passed; five grounded endpoint answers; missing-key fallback and app rate limit verified |
| Cloudinary | Implementation, safe-error and folder-scope tests pass; live upload blocked by API-key permissions (`403 actions=["create"]`) |
| MongoDB media fallback | Live Atlas upload, byte retrieval and deletion passed; public `/api/media/:id` route covered by tests |

## Visual audit notes

- No horizontal overflow was observed at desktop, tablet or mobile widths.
- The skills constellation, lamp, portrait, theme reveal, command palette, mobile menu and admin login were inspected in screenshots.
- The local preview intentionally has no API process, so `/api/portfolio` and `/api/analytics/events` return expected 404s. The UI falls back to static content and reports contact failures honestly.
- The netlify host in `netlify.toml` is still a placeholder and must be replaced by the owner before deployment.

## Not verified

These require credentials, external services or deployment approval and were **not** exercised:

- Cloudinary uploads, public retrieval and deletion (blocked by shared-environment folder permissions)
- Netlify proxy and Render deployment
- A real visitor analytics dashboard with production traffic

These remain documented owner setup steps and are not claimed as verified.
