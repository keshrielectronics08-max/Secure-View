# SecureView

**Premium CCTV project showcase, security solutions, online estimator and quotation platform.**

SecureView is a complete full-stack web application for a CCTV installation business. Customers can explore installed projects, understand camera and solution options, configure a CCTV system, see an itemised live estimate, and generate a professional PDF quotation. The business manages every piece of content, pricing, quotations and leads from a secure admin panel.

There is **no e-commerce** anywhere in the product: no cart, no checkout, no product selling. It is a service business website built around projects, estimation and enquiries.

---

## 1. What's included

### Public website
- Premium responsive marketing site with a sticky navigation bar, hero, project showcase, solution categories, setup packages, why-choose-us, testimonials, contact section, footer and floating WhatsApp button.
- **Project showcase** with category filters, search, project detail pages, galleries and "Get Similar Estimate" shortcuts.
- **Product showcase** with admin-managed images, full specifications and a draggable 360° viewer (no prices).
- **Solutions** for Home, Office, Shop, School, Hospital, Factory, Warehouse and Commercial spaces, each with a detail page.
- **Services** pages for installation, AMC, remote monitoring and consultation.
- **Camera guides** for indoor, outdoor and PTZ cameras.
- **Support** centre with FAQs and contact details.
- **Contact page** with a working message form, Google Maps embed and a site-visit request modal.

### Online CCTV estimator
Seven-step configuration: location, camera mix (split the total across multiple camera types), resolution, DVR/NVR and channels, storage, additional requirements, and customer details.
- Live itemised pricing while configuring.
- Cost breakdown (cameras, recorder, storage, accessories, installation, GST, total).
- The estimate is recalculated authoritatively on the server before a quotation is saved.
- Generates a unique quotation number and a downloadable **PDF quotation**.
- WhatsApp handoff with the quotation number and requirement summary pre-filled.

### Admin panel (`/admin`)
Secure JWT login and a dashboard for:
- Projects and project categories
- Solutions and services
- CCTV packages
- Products (cameras, NVR/DVR, accessories) with multi-image upload and 360° frames
- Estimator pricing (camera types, resolutions, DVR/NVR, storage, cable and accessories, installation charges, tax)
- Quotations (view, update status, download PDF, delete)
- Customer leads with pipeline statuses and admin notes, plus CSV export
- Contact messages
- Testimonials
- Website banners
- Reports (quotation value by month, lead pipeline, camera demand)
- Business settings and admin password

---

## 2. Tech stack

| Layer | Technology |
| --- | --- |
| Frontend | Next.js 15 (App Router), TypeScript, Tailwind CSS, Framer Motion, Lucide icons |
| Backend | Node.js, Express 4, TypeScript |
| Database | MongoDB with Mongoose |
| Auth | JWT (Bearer), bcrypt password hashing, login rate limiting |
| PDF | PDFKit, generated server-side |
| Uploads | Multer (JPG/PNG/WEBP, 5 MB limit) |

---

## 3. Project structure

```
secureview/
├── client/                 # Next.js frontend
│   ├── public/images/      # Bundled SVG illustrations
│   └── src/
│       ├── app/            # Public pages, admin pages, metadata, sitemap
│       ├── components/     # Site, admin and UI components
│       └── lib/            # API clients, types, pricing logic, helpers
├── server/                 # Express API
│   ├── src/
│   │   ├── models/         # Mongoose models
│   │   ├── routes/         # Public, auth and admin routes
│   │   ├── services/       # Estimation engine and PDF generator
│   │   ├── middleware/     # Auth and error handling
│   │   ├── seed.ts         # Idempotent demo content seed
│   │   └── index.ts        # API entry point
│   └── uploads/            # Admin-uploaded images (runtime)
├── docs/DEPLOYMENT.md
└── README.md
```

---

## 4. Quick start

### Prerequisites
- Node.js 18+ (developed on Node 26)
- npm
- MongoDB is **optional for local development** (see below)

### 4.1 Start the API

```bash
cd server
npm install
copy .env.example .env      # Windows
# cp .env.example .env     # macOS / Linux
npm run dev
```

The API starts at `http://localhost:4000`.

**Local database:** if `MONGODB_URI` is empty in development, the server starts a project-local MongoDB runtime automatically (`mongodb-memory-server`) with persistent data in `server/.mongo-data`. The first start downloads a MongoDB binary (hundreds of MB), so give it a few minutes.

> **Windows 10 note:** MongoDB 8.x requires a newer Windows version. This project was verified with MongoDB 7.0, and `server/.env` pins `MONGOMS_VERSION=7.0.14` for the local runtime. On Windows 11 or when using MongoDB Atlas, you can remove that setting.

To use a real MongoDB instead, set `MONGODB_URI` in `server/.env` (for example `mongodb://127.0.0.1:27017/secureview` or an Atlas URI).

The first start seeds:
- Admin account: `admin@secureview.in` / `Admin@12345`
- Settings, pricing, projects, solutions, packages, testimonials and banners

Change the admin password and `JWT_SECRET` before any real deployment.

### 4.2 Start the website

```bash
cd client
npm install
copy .env.example .env.local
npm run dev
```

Open **http://localhost:3000**. Admin panel: **http://localhost:3000/admin/login**.

### 4.3 Useful commands

| Command | Where | Purpose |
| --- | --- | --- |
| `npm run dev` | server / client | Development server |
| `npm run build` | server / client | Production build |
| `npm start` | server / client | Run the production build |
| `npm run typecheck` | server / client | TypeScript check |
| `npm run seed` | server | Re-run the idempotent seed |

From the repository root you can also use `npm run dev:server`, `npm run dev:client`, `npm run build`, `npm run typecheck` and `npm run seed`.

---

## 5. Configuration

### Server (`server/.env`)

| Variable | Description |
| --- | --- |
| `PORT` | API port (default `4000`) |
| `NODE_ENV` | `development` or `production` |
| `MONGODB_URI` | MongoDB connection string. Empty in development uses the local runtime. |
| `JWT_SECRET` | Long random secret for signing admin tokens |
| `JWT_EXPIRES_IN` | Token lifetime (default `7d`) |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | Credentials used when the admin is first seeded |
| `SEED_ON_START` | Seed demo content on startup (default: true outside production) |
| `CLIENT_URL` | Allowed frontend origin(s), comma separated |
| `MONGOMS_VERSION` | Optional MongoDB version for the local development runtime |

### Client (`client/.env.local`)

| Variable | Description |
| --- | --- |
| `NEXT_PUBLIC_API_URL` | Public API base URL, e.g. `https://api.example.com/api` |
| `API_URL` | API URL for server-side rendering (can be internal) |
| `NEXT_PUBLIC_SITE_URL` | Canonical website URL for SEO |

---

## 6. The estimator

All calculator values come from the database and are editable at **Admin → Pricing & Configuration**:

- Camera types and base prices
- Resolution surcharges
- DVR/NVR models, channels and prices
- Storage options and price per GB for custom storage
- Cable, power, labour and other add-ons (per camera, per 8-camera bundle or fixed, with required items and automatic tiers)
- GST rate (shown as included in the price) and currency

All prices entered in the admin panel are treated as **GST-inclusive**: the GST portion is shown as a breakdown on estimates and quotations, but it is never added on top of the configured price.

Add-ons support three units (per camera, per 8-camera bundle, one-time). Items can be marked **required** (always included) and can share an **auto group**: the matching tier is selected from the camera count using its `Max cams` value. This powers essentials like junction boxes and the 12V 5A / 10A / 20A power supply selection. Each add-on can also be scoped to **Analog**, **IP** or **All** systems, so an IP configuration automatically uses Cat 6, a PoE switch and RJ45 connectors while an analog system uses 3+1 cable, BNC/DC connectors and a 12V power supply.

The browser computes a live preview with the same rules, but the server always recalculates the estimate before saving a quotation, so client-side tampering cannot change a saved price.

**Disclaimer shown in the estimator and on the PDF:**
> Final quotation may vary depending on site inspection, cable length, installation complexity and actual requirements.

---

## 7. API overview

| Method | Endpoint | Access |
| --- | --- | --- |
| GET | `/api/health` | Public |
| GET | `/api/public/home` | Public |
| GET | `/api/public/projects` · `/api/public/projects/:slug` | Public |
| GET | `/api/public/services` · `/api/public/services/:slug` | Public |
| GET | `/api/public/packages` · `/api/public/testimonials` · `/api/public/settings` | Public |
| GET | `/api/public/products` · `/api/public/products/:slug` | Public |
| GET | `/api/public/categories` | Public |
| GET | `/api/public/search?q=` | Public |
| GET | `/api/public/estimator-config` | Public |
| POST | `/api/public/estimate` | Public |
| POST | `/api/public/quotations` | Public (rate limited) |
| GET | `/api/public/quotations/:no/pdf?token=` | Public with access token |
| POST | `/api/public/contact` · `/api/public/leads` | Public (rate limited) |
| POST | `/api/admin/auth/login` | Public (strictly rate limited) |
| GET | `/api/admin/auth/me` · POST `/api/admin/auth/change-password` | Admin |
| GET | `/api/admin/dashboard` · `/api/admin/reports` | Admin |
| CRUD | `/api/admin/projects`, `categories`, `services`, `packages`, `testimonials`, `banners` | Admin |
| GET/PUT | `/api/admin/pricing` · `/api/admin/settings` | Admin |
| GET/PATCH/DELETE | `/api/admin/quotations[/:id]` · GET `/api/admin/quotations/:id/pdf` | Admin |
| GET/PATCH/DELETE | `/api/admin/leads[/:id]` · GET `/api/admin/leads/export.csv` | Admin |
| GET/PATCH/DELETE | `/api/admin/messages[/:id]` | Admin |
| POST | `/api/admin/upload` | Admin |

Admin endpoints require `Authorization: Bearer <token>`.

---

## 8. Security notes

- Passwords are hashed with bcrypt; login is rate limited to 10 attempts per 15 minutes.
- All admin APIs are protected by JWT middleware.
- Request bodies are validated with Zod on public write endpoints and Mongoose validation throughout.
- Uploads are restricted to JPG/PNG/WEBP with a 5 MB limit (SVG is rejected to avoid script injection).
- Helmet security headers, strict CORS allow-list and global rate limiting are enabled.
- Quotation PDFs are only reachable with the quotation's random access token (or through the admin API).
- The admin token is stored in `localStorage` in this implementation. For higher-security deployments consider switching to httpOnly cookies (the server already accepts a `token` cookie) or adding a short session expiry.

---

## 9. Deployment

See **[docs/DEPLOYMENT.md](docs/DEPLOYMENT.md)** for MongoDB Atlas, API hosting, Vercel deployment, environment variables, backups and troubleshooting.

For a VPS, a ready-to-run Docker stack (MongoDB + API + frontend + Caddy HTTPS) is included in **[deploy/](deploy/README.md)**.

For a free managed deployment with Vercel + Render + MongoDB Atlas, follow **[docs/FREE-DEPLOYMENT.md](docs/FREE-DEPLOYMENT.md)**.

---

## 10. Design note

The brief referenced an uploaded SecureView screenshot, but no screenshot was available in this conversation, so the interface follows the written design system: clean white surfaces, navy blue and charcoal typography, light blue secondary panels, rounded cards, subtle borders and shadows, and a premium corporate feel. Every colour, section and component is centralised in `client/tailwind.config.ts` and `client/src/app/globals.css`, so the palette can be adjusted in one place.

Project and hero imagery is hand-crafted SVG illustration (bundled in `client/public/images`) and can be replaced at any time with real photos through the admin image upload fields.

---

## 11. Verified in this build

- `server`: TypeScript typecheck passes.
- `client`: `npm run build` passes (Next.js production build).
- API end-to-end tested against MongoDB: admin login, dashboard, estimator calculation, quotation creation, PDF download, search, contact form, site-visit lead and admin CRUD.
- Estimator wizard completed in a real browser session, generating and saving a quotation.
