# Tempo — Deployment Guide

This guide covers production deployment on AWS (EC2 + MongoDB Atlas + optional S3). Actual AWS provisioning is deferred until you are ready to go live; this document and the env templates are the deploy prep deliverable for Phase 8.

## Architecture (recommended)

```
Internet
   │
   ▼
CloudFront (optional CDN for static assets / uploads)
   │
   ▼
EC2 — Node.js (tempo-backend)
   ├── /api/v1/*     REST API
   ├── /uploads/*    local files (or S3 URLs when STORAGE_MODE=s3)
   ├── /admin/*      admin SPA (when SERVE_FRONTENDS=true)
   └── /*            public SPA (when SERVE_FRONTENDS=true)
   │
   ▼
MongoDB Atlas
```

Alternative: run frontends on separate hosts (S3 + CloudFront for static sites) and point `VITE_API_URL` at your API domain. The monorepo supports both patterns.

---

## 1. Environment variables

Copy and fill in production values:

```bash
cp tempo-backend/.env.example tempo-backend/.env
```

| Variable | Production notes |
|----------|------------------|
| `NODE_ENV` | `production` |
| `PORT` | `5000` (or behind reverse proxy) |
| `MONGODB_URI` | MongoDB Atlas connection string |
| `JWT_SECRET` | Long random string (64+ chars) |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | Change from defaults before seeding |
| `CORS_ORIGINS` | Your public + admin origins if frontends are separate |
| `SERVE_FRONTENDS` | `true` to serve built SPAs from the API server |
| `STORAGE_MODE` | `local` (disk on EC2) or `s3` (stub ready; wire SDK when credentials exist) |
| `S3_*` | Required when `STORAGE_MODE=s3` |

When `SERVE_FRONTENDS=true` and frontends are served from the same host, set:

```env
CORS_ORIGINS=https://yourdomain.com
```

---

## 2. Build frontends

From the repo root:

```bash
npm run install:all
npm run build
```

This produces:

- `tempo-frontEnd/dist` — public site
- `tempo-admin/dist` — admin panel (built with `base: /admin/`)

---

## 3. Seed database (first deploy only)

```bash
cd tempo-backend
npm run seed
npm run seed:settings
npm run seed:tour   # optional sample tour
```

Or from root: `npm run seed:all`

---

## 4. Start the server

```bash
# tempo-backend/.env
SERVE_FRONTENDS=true
NODE_ENV=production

npm start
```

Verify:

```bash
curl https://yourdomain.com/api/v1/health
```

- Public site: `https://yourdomain.com/`
- Admin panel: `https://yourdomain.com/admin/`

---

## 5. EC2 setup (outline)

1. Launch Ubuntu 22.04+ instance (t3.small or larger).
2. Install Node.js 20+ and PM2: `npm i -g pm2`
3. Clone repo, run `npm run install:all`, `npm run build`, configure `.env`
4. Start with PM2: `pm2 start tempo-backend/src/server.js --name tempo`
5. Put Nginx in front as reverse proxy (SSL via Let's Encrypt):

```nginx
server {
  listen 443 ssl;
  server_name yourdomain.com;

  location / {
    proxy_pass http://127.0.0.1:5000;
    proxy_http_version 1.1;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    client_max_body_size 50M;
  }
}
```

6. Open ports 80/443 in the security group.

---

## 6. MongoDB Atlas

1. Create a free/paid cluster in `ap-south-1` (Mumbai) for low latency in India.
2. Database user with read/write on `tempo` database.
3. Network access: allow EC2 public IP (or VPC peering for production hardening).
4. Set `MONGODB_URI` in backend `.env`.

---

## 7. S3 storage (later)

When ready to move uploads off disk:

1. Create S3 bucket + IAM user with `s3:PutObject` on `settings/*` and `tours/*`
2. Optional CloudFront distribution for `S3_PUBLIC_URL`
3. Set in `.env`:

```env
STORAGE_MODE=s3
S3_BUCKET=your-bucket
S3_REGION=ap-south-1
S3_ACCESS_KEY=...
S3_SECRET_KEY=...
S3_PUBLIC_URL=https://cdn.yourdomain.com
```

4. Install `@aws-sdk/client-s3` and complete the stub in `tempo-backend/src/utils/storage.js`

Until then, `STORAGE_MODE=local` keeps files in `tempo-backend/uploads/` — back up this folder on deploys.

---

## 8. Manual QA checklist

### Public site
- [ ] Home loads: carousel, hero video/image, FAQ accordion
- [ ] Tours list filters (destination, month, status)
- [ ] Tour detail page: itinerary, gallery, booking form submits
- [ ] Contact form submits and shows toast
- [ ] How to Pay page shows bank details + QR from settings
- [ ] Footer links and mobile nav work
- [ ] 404 page for unknown routes

### Admin panel (`/admin/`)
- [ ] Login with seeded admin credentials
- [ ] Dashboard stats match DB counts
- [ ] Create/edit tour with hero + gallery upload
- [ ] Drag-reorder itinerary days
- [ ] Duplicate tour / recurring group workflow
- [ ] Leads list, convert lead → booking
- [ ] Update booking status
- [ ] Contact messages list
- [ ] Settings: logo, QR, hero media upload
- [ ] Sessions: list devices, revoke one session
- [ ] Logout works

### API / ops
- [ ] `GET /api/v1/health` returns OK
- [ ] Uploaded images load at `/uploads/...`
- [ ] Tour status cron runs (check logs after 4h or trigger manually in dev)
- [ ] `EMAIL_ENABLED=false` — no SMTP errors on lead/booking/contact

---

## 9. Security reminders

- Change default admin password immediately after first seed
- Use strong `JWT_SECRET` in production
- Keep `.env` out of git
- Restrict MongoDB Atlas IP allowlist
- Enable HTTPS everywhere before going live
