# GenZ Tour & Travel Platform — Project Rules

> Single source of truth for all architectural and product decisions.
> Last updated: Phase 0 + Phase 1 kickoff.

---

## 1. Repository Structure

```
tempo/
├── PROJECT_RULES.md       # This file
├── README.md              # Local setup instructions
├── tempo-backend/         # Express + MongoDB API (serves both frontends)
├── tempo-frontEnd/        # Public website (no auth)
└── tempo-admin/           # Admin panel (JWT auth)
```

- **One centralized backend** — no separate client-side backend.
- **Two separate React apps** — public and admin are different Vite projects.
- **No user authentication** on the public site.

---

## 2. Tech Stack

| Layer | Choice |
|-------|--------|
| Database | MongoDB + Mongoose |
| API | Node.js + Express, REST `/api/v1/` |
| Public UI | React 19 + Vite |
| Admin UI | React 19 + Vite (separate project) |
| Auth | JWT, 30-day expiry, stored in `localStorage` (admin only) |
| Images | Multer (local `/uploads/`) now; S3 adapter later via `STORAGE_MODE` env |
| Email | Abstracted `sendEmail()` — disabled by default (`EMAIL_ENABLED=false`) |
| Cron | `node-cron` every 4 hours for tour status auto-update |
| Deployment | AWS (deferred until project completion) |

---

## 3. Authentication (Admin Only)

- **Single admin account** for MVP (hardcoded via seed script + env vars).
- **JWT** with **30-day** expiration.
- **Multi-device login** supported — each login creates an `AdminSession` record.
- Admin can **view active sessions** and **revoke individual devices**.
- Logout revokes only the current session.
- Protected routes require valid JWT + non-revoked session.

### Env vars (backend)

```
ADMIN_EMAIL=admin@tempo.travel
ADMIN_PASSWORD=<secure-password>
JWT_SECRET=<random-secret>
JWT_EXPIRES_IN=30d
```

---

## 4. Data Models

### Admin
- `email`, `passwordHash`, `createdAt`

### AdminSession
- `adminId`, `tokenId` (jti), `userAgent`, `ip`, `createdAt`, `expiresAt`, `isRevoked`

### Tour
- **Basic:** `title`, `slug` (unique, SEO-friendly), `heroImage`, `gallery[]`, `video?`, `description?`, `startDate`, `endDate`, `days`, `nights`, `destinations[]` (free text)
- **Main categories:** `mainCategories[]` (ref MainCategory — many-to-many)
- **Pickup/Drop:** `pickupPoints[{ label, time }]`, `dropPoints[{ label, time }]`
- **Pricing:** `pricingType: 'flat' | 'category'` — either flat OR categories, never both
  - `flatPrice` (INR) OR `categories[{ name, price }]`
- **Itinerary:** `itinerary[{ day, title, description?, time?, order }]` — Day 1/2/3 based (not calendar dates)
- **Lists:** `inclusions[]`, `exclusions[]`, `thingsToCarry[]`, `notes[]`
- **Status:** `upcoming | active | completed | cancelled` (auto-updated every 4h by cron)
- **Flags:** `isFeatured`, `isTrending`, `isHidden` (draft — excluded from public API)
- **Recurring:** `recurrenceGroupId?`, `isRecurrenceEnded?`
- **Timestamps:** `createdAt`, `updatedAt`

### Lead
- `tourId`, `name`, `phone`, `email`, `seats`, `preferredCategory?`, `message?`
- `status: new | contacted | converted | closed`
- `createdAt`

### Booking
- `leadId?`, `tourId`, `name`, `phone`, `email`, `seats`, `preferredCategory?`, `amount?`
- `status: pending | confirmed | cancelled`
- `createdAt`, `updatedAt`

### ContactMessage
- `name`, `phone`, `email`, `subject?`, `message`, `createdAt`

### Testimonial
- `name`, `trip`, `text`, `rating` (1–5), `order`, `isActive`

### Faq
- `question`, `answer`, `order`, `isActive`

### PlatformSettings (singleton — one active document)
- `companyName`, `logo`, `tagline`
- `phones[]`, `whatsapp`, `email`
- `socialLinks[{ platform, url }]`
- `bankDetails{ accountName, accountNumber, ifsc, bankName, branch? }`
- `upiId`, `qrCodeImage`, `paymentNotes`
- `heroBackgroundImage?`, `heroBackgroundVideo?` (for future dynamic hero)

---

## 5. Tour Business Rules

- Currency is always **INR**.
- **No seat capacity** tracking for now.
- **No online payment** — offline UPI/bank transfer only.
- Tour status auto-transitions based on `startDate` / `endDate` vs current date (cron every 4h).
- **Cancellation workflow** deferred to a future phase.
- Public API excludes `isHidden: true` tours.
- Featured tours shown on Home via `isFeatured: true` (legacy).
- Trending tours shown on Home slider via `isTrending: true`.

### MainCategory
- `title`, `slug`, `description`, `isActive`, `mainImage` (required), `subImages[]`, `videos[]`, `order`
- Tours link via `Tour.mainCategories[]` (many-to-many)

### Recurring Tours
- Each occurrence is a **separate Tour document**.
- Linked via shared `recurrenceGroupId`.
- Admin manually picks start/end dates per occurrence.
- Itinerary uses Day 1/2/3 — copied as-is on duplicate (no timeline date changes needed).
- Any field can differ per occurrence.
- Admin can view all occurrences in a group.
- No bulk edit/cancel in MVP.
- `isRecurrenceEnded` flag to mark a series as finished.

---

## 6. Booking / Lead Flow

1. User submits booking form on tour detail → creates **Lead** (`status: new`).
2. Admin contacts user offline, converts lead → **Booking** (`status: pending`).
3. Admin confirms payment offline → updates booking to `confirmed`.
4. Contact Us form → saves **ContactMessage** (separate from leads).
5. User edits/cancellations handled offline; admin updates records manually.
6. On submit: **toast on same page** (no redirect).
7. Email notifications fire-and-forget — failure must never block the user flow.

---

## 7. Public Frontend Pages

| Page | Notes |
|------|-------|
| Home | Hero, category slider, info box, main category showcase, trending, testimonials & FAQ from API |
| Tours Listing | Filter by destination, date range, price; sort by start date asc |
| Tour Detail | Full info + booking form |
| About Us | Company story |
| Contact Us | Form + phone + WhatsApp (`wa.me` link) |
| How to Pay | Bank details, UPI, QR from PlatformSettings |

### Design System (from reference)
- **Glassmorphism:** `backdrop-blur`, semi-transparent teal panels, subtle white borders
- **Typography:** Modern geometric sans (Inter / Poppins)
- **Primary accent:** Vibrant teal (`#00B4A6` range)
- **CTAs:** Pill-shaped buttons
- **Mobile-first**, GenZ aesthetic
- Content driven by API where possible (settings, tours, featured)

---

## 8. Admin Panel Pages (tempo-admin)

| Page | Phase |
|------|-------|
| Login | 1 |
| Sessions (view/revoke devices) | 1 |
| Dashboard (stats) | 7 |
| Platform Settings | 2 |
| Tour List + CRUD | 3 |
| Recurring Tour Flow | 4 |
| Leads Inbox | 5 |
| Bookings Management | 5 |
| Main Categories | 9 |
| Content (Testimonials & FAQ) | 11 |

---

## 9. API Conventions

- Base path: `/api/v1/`
- Auth header: `Authorization: Bearer <token>`
- Error format: `{ success: false, message: string, errors?: object }`
- Success format: `{ success: true, data: ... }`
- Dates: ISO 8601, timezone-aware (IST for display)
- Image URLs: `/uploads/<filename>` (local) or S3 URL (future)

### Key Routes (planned)

```
POST   /api/v1/admin/login
POST   /api/v1/admin/logout
GET    /api/v1/admin/sessions
DELETE /api/v1/admin/sessions/:id
GET    /api/v1/admin/me

GET    /api/v1/settings/public
PUT    /api/v1/settings                    (admin)

GET    /api/v1/tours                         (public, filtered)
GET    /api/v1/tours/:slug                   (public)
POST   /api/v1/tours                         (admin)
PUT    /api/v1/tours/:id                     (admin)
DELETE /api/v1/tours/:id                     (admin)
POST   /api/v1/tours/:id/duplicate           (admin)
GET    /api/v1/tours/group/:groupId          (admin)

POST   /api/v1/leads                         (public)
POST   /api/v1/contact                       (public)
GET    /api/v1/leads                         (admin)
PATCH  /api/v1/leads/:id                     (admin)
POST   /api/v1/leads/:id/convert             (admin)
GET    /api/v1/bookings                      (admin)
PATCH  /api/v1/bookings/:id                  (admin)
```

---

## 10. Email (Disabled for Now)

```
EMAIL_ENABLED=false
SMTP_HOST=
SMTP_PORT=
SMTP_USER=
SMTP_PASS=
ADMIN_NOTIFY_EMAIL=
```

When `EMAIL_ENABLED=false`, `sendEmail()` logs and returns without throwing.

---

## 11. Deferred / Out of Scope (MVP)

- Online payments (Razorpay/Stripe)
- User accounts / login
- Tour cancellation workflow
- Seat capacity / overbooking prevention
- Admin notes on bookings
- Spam protection / captcha
- Staging environment
- AWS deployment
- Hindi / i18n
- S3 image storage (adapter stub only in Phase 8)
- Error monitoring (Sentry)
- Bulk edit/cancel for recurring tour groups

---

## 12. Phase Execution Order

| Phase | Scope | Status |
|-------|-------|--------|
| 0 | Foundation, this file, repo scaffold | Done |
| 1 | Backend auth + admin login/sessions | Done |
| 2 | Platform Settings + Multer uploads | Done |
| 3 | Tour CRUD + public read API + status cron | Done |
| 4 | Recurring tours workflow | Done |
| 5 | Leads + Bookings + Contact + email stub | Done |
| 6 | Public frontend (full website) | Done |
| 7 | Admin dashboard + polish | Done |
| 8 | Deploy prep (env templates, S3 stub, README) | Done |
| 9 | Main categories, home/category/detail redesign, trending | Done |
| 10 | Polish — tours page, dashboard stats, nav/footer consistency | Done |
| 11 | Content CMS — testimonials & FAQ admin + public API | Done |
