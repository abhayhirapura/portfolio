# APSR Studio — Abhay Pratap Singh Rajawat

[Live portfolio](https://apsrr.netlify.app/) · [Résumé (PDF)](https://apsrr.netlify.app/Abhay_Updated_Resume.pdf) · [Run locally](#local-development)

Clone `https://github.com/abhayhirapura/portfolio.git` and enter `portfolio` before running the local development steps. Start with the frontend to browse static portfolio content. Start the API from a second terminal for database-backed features.

A cinematic, accessible developer portfolio with a real full-stack backend, admin dashboard, anonymised analytics, contact inbox, and an optional grounded AI assistant.

Live site: [apsrr.netlify.app](https://apsrr.netlify.app)

## Stack

- **Frontend:** React 19, Vite 8, Tailwind CSS 3, framer-motion, React Router 7, lucide-react
- **Backend:** Node.js 20+, Express 4, MongoDB Atlas, Mongoose 8, Zod, JWT, bcrypt
- **Optional integrations:** Resend or SMTP email, Google Gemini, MongoDB media storage, Cloudinary or S3-compatible storage
- **Hosting:** Netlify (frontend + `/api` proxy) and Render (API)

## Features

- Studio-door entrance with skip and persisted preference
- Interactive hero lamp, command palette (`⌘K`), quick dock, scroll progress
- Dark and light themes, reduced-motion support, printable recruiter mode
- Four honest case studies: FrameNex AI, PrepNexx, Khushi Kirana, VivaMate AI
- Anonymised analytics, contact inbox, project and content editing, resume uploads
- Admin dashboard at `/admin` with JWT sessions in HttpOnly cookies

No achievements, metrics, screenshots, or links are fabricated. Project visuals use identity cards because genuine screenshots were not supplied.

## Project structure

```text
├── public/                 # portrait, resume, favicon, robots, sitemap
├── shared/                 # canonical portfolio content
├── src/
│   ├── components/         # intro, hero, layout, projects, UI
│   ├── context/            # theme, studio entrance, site content
│   ├── data/               # re-export of shared content
│   ├── hooks/              # analytics, metadata, GitHub stats
│   ├── lib/                # API client, utilities
│   ├── pages/              # Home, ProjectDetail, Recruiter, Privacy, Admin, 404
│   └── sections/           # About, Skills, Projects, Experience, Terminal, etc.
├── server/
│   ├── src/
│   │   ├── config/         # env, database, default content
│   │   ├── controllers/    # public, contact, analytics, assistant, admin
│   │   ├── middleware/      # auth, CORS guard, errors, limits, validation
│   │   ├── models/         # Admin, Message, Project, SiteContent, AnalyticsEvent
│   │   ├── routes/         # health, public, contact, analytics, assistant, admin
│   │   ├── scripts/        # seed, create-admin
│   │   ├── services/       # content, email, AI, storage
│   │   └── utils/          # helpers, logger
│   └── tests/              # node:test + supertest
├── netlify.toml            # SPA, API proxy, headers
├── render.yaml             # Render blueprint
└── *.md                    # plan, checklist, API, deployment, security, tests
```

## Local development

### Frontend

```bash
npm install
cp .env.example .env       # optional
npm run dev                # http://localhost:5173
```

The Vite dev server proxies `/api` to `http://localhost:5001` by default.

### Backend

```bash
cd server
cp .env.example .env       # set MONGODB_URI and JWT_SECRET
npm install
npm run seed
ADMIN_EMAIL=you@example.com ADMIN_PASSWORD='a-long-random-password' npm run create-admin
npm run dev                # http://localhost:5001
```

Without `MONGODB_URI`, the API starts with `status: "degraded"` and database routes return an honest `503`; the frontend falls back to static content.

## Scripts

| Location | Command | Purpose |
| --- | --- | --- |
| root | `npm run dev` | Vite dev server |
| root | `npm run build` | Production build |
| root | `npm run lint` | ESLint |
| server | `npm run dev` | API with watch mode |
| server | `npm start` | API |
| server | `npm test` | Backend tests |
| server | `npm run seed` | Idempotent content/project seed |
| server | `npm run create-admin` | Create or rotate the admin |

## Content editing

Static content lives in `shared/portfolioContent.js`. After the backend is seeded, the admin dashboard can edit project fields, personal content, uploads, and messages. The seed script uses `$setOnInsert` so it never overwrites admin edits.

## Documentation

- [IMPLEMENTATION_PLAN.md](./IMPLEMENTATION_PLAN.md)
- [FEATURE_CHECKLIST.md](./FEATURE_CHECKLIST.md)
- [TEST_REPORT.md](./TEST_REPORT.md)
- [ACCEPTANCE_REPORT.md](./ACCEPTANCE_REPORT.md)
- [API_DOCUMENTATION.md](./API_DOCUMENTATION.md)
- [DEPLOYMENT_GUIDE.md](./DEPLOYMENT_GUIDE.md)
- [SECURITY.md](./SECURITY.md)

## Status

Frontend build and lint pass; 15 Playwright browser tests pass; 32 backend tests pass, including MongoDB in-memory integration coverage; both dependency audits report 0 vulnerabilities. Live MongoDB Atlas, Resend delivery and Gemini answers have been verified with owner credentials. MongoDB media storage is the verified durable fallback while the shared Cloudinary environment blocks folder-level API-key permissions. Deployment is in progress.
