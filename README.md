# Tempo — GenZ Tour & Travel Platform

MERN stack monorepo for a group travel platform targeting Indian destinations.

## Projects

| Folder | Port | Description |
|--------|------|-------------|
| `tempo-backend` | 5000 | Express REST API |
| `tempo-admin` | 5174 | Admin panel (JWT auth) |
| `tempo-frontEnd` | 5173 | Public website (no auth) |

See [PROJECT_RULES.md](./PROJECT_RULES.md) for all product and architecture decisions.

## Prerequisites

- Node.js 20+
- MongoDB running locally (or MongoDB Atlas URI)

## Quick Start

### 1. Backend

```bash
cd tempo-backend
cp .env.example .env
npm install
npm run seed    # creates hardcoded admin user
npm run dev     # http://localhost:5000
```

Default admin credentials (change in `.env`):
- Email: `admin@tempo.travel`
- Password: `TempoAdmin@123`

### 2. Admin Panel

```bash
cd tempo-admin
cp .env.example .env
npm install
npm run dev     # http://localhost:5174
```

### 3. Public Frontend

```bash
cd tempo-frontEnd
npm install
npm run dev     # http://localhost:5173
```

## API Health Check

```bash
curl http://localhost:5000/api/v1/health
```

## Production Build (single-server)

Serve both frontends from the Express API:

```bash
# From repo root
npm run install:all
npm run build          # builds public + admin with /api/v1 API URL

cd tempo-backend
cp .env.example .env
# Set SERVE_FRONTENDS=true, NODE_ENV=production, production MONGODB_URI + JWT_SECRET
npm run seed:all       # first deploy only
npm start              # serves API + public site + /admin
```

See [DEPLOYMENT.md](./DEPLOYMENT.md) for full AWS/Atlas/S3 guide and QA checklist.

## Phase Status

- [x] Phase 0 — Foundation & project rules
- [x] Phase 1 — Admin auth (JWT, multi-device sessions)
- [x] Phase 2 — Platform settings + file uploads
- [x] Phase 3 — Tour CRUD
- [x] Phase 4 — Recurring tours
- [x] Phase 5 — Leads & bookings
- [x] Phase 6 — Public frontend
- [x] Phase 7 — Admin dashboard + polish
- [x] Phase 8 — Deploy prep
- [x] Phase 9 — Main categories, redesign & trending
- [x] Phase 10 — Polish (tours page, dashboard, nav/footer)
- [x] Phase 11 — Content CMS (testimonials & FAQ)
