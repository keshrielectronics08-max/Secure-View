# Deployment Guide

SecureView runs as two deployables: a **Next.js frontend** and an **Express + MongoDB API**. They can live on one server or separately.

```
Browser ──► Next.js (client) ──► Express API (server) ──► MongoDB
                  │                     │
                  └── /images (SVG)     └── /uploads (admin images)
```

---

## 1. Production checklist

- [ ] MongoDB database created (Atlas or self-hosted)
- [ ] Strong `JWT_SECRET` generated
- [ ] `ADMIN_EMAIL` / `ADMIN_PASSWORD` set before the first seed (or password changed after login)
- [ ] `NODE_ENV=production`
- [ ] `CLIENT_URL` set to the exact frontend origin
- [ ] HTTPS enabled on both frontend and API
- [ ] Persistent disk/volume for `server/uploads` (or migrate uploads to object storage)
- [ ] Database and uploads backups scheduled
- [ ] `SEED_ON_START=false` after the initial content seed
- [ ] Admin password changed from the seeded default

---

## 2. Database (MongoDB Atlas)

1. Create a free/paid cluster at [mongodb.com/atlas](https://www.mongodb.com/atlas).
2. Create a database user with a strong password.
3. Add your API host's IP (or `0.0.0.0/0` during setup, then restrict it).
4. Copy the connection string and append the database name:
   ```
   mongodb+srv://USER:PASSWORD@cluster0.xxxxx.mongodb.net/secureview?retryWrites=true&w=majority
   ```
5. Set it as `MONGODB_URI` on the API host.

Self-hosting is also supported (`mongodb://127.0.0.1:27017/secureview`) or with Docker:

```yaml
services:
  mongo:
    image: mongo:7
    restart: unless-stopped
    ports: ["27017:27017"]
    volumes: ["mongo-data:/data/db"]
volumes:
  mongo-data:
```

---

## 3. Deploy the API (Express)

The API lives in `server/`. It needs a Node host such as Render, Railway, Fly.io or a VPS.

**Build/start commands**

```bash
npm install
npm run build
npm start        # node dist/index.js
```

**Environment variables**

```env
NODE_ENV=production
PORT=4000
MONGODB_URI=mongodb+srv://...
JWT_SECRET=<long random string>
JWT_EXPIRES_IN=7d
ADMIN_EMAIL=admin@yourdomain.com
ADMIN_PASSWORD=<strong password>
SEED_ON_START=true     # first deploy only, then false
CLIENT_URL=https://www.yourdomain.com
```

**Health check:** `GET /api/health`

**Uploads:** admin-uploaded images are written to `server/uploads/`. Attach a persistent disk at that path on your host, or adapt `multer` storage in `server/src/routes/admin/settings.ts` to S3/Cloudinary before scaling to multiple API instances.

**VPS example (Ubuntu)**

```bash
git clone <repo> /var/www/secureview
cd /var/www/secureview/server
npm install && npm run build
npm install -g pm2
pm2 start dist/index.js --name secureview-api
pm2 save
# Put Nginx in front and proxy /api and /uploads to http://127.0.0.1:4000
```

---

## 4. Deploy the frontend (Next.js)

The frontend lives in `client/`. Vercel is the simplest option; any Node host works.

**Build/start commands**

```bash
npm install
npm run build
npm start        # next start -p 3000
```

**Environment variables**

```env
NEXT_PUBLIC_API_URL=https://api.yourdomain.com/api
API_URL=https://api.yourdomain.com/api
NEXT_PUBLIC_SITE_URL=https://www.yourdomain.com
```

`API_URL` is used by server-rendered pages; `NEXT_PUBLIC_API_URL` is used by the browser. If both point to the same public API, that is fine.

**Vercel:** import the repository, set the root directory to `client`, add the variables above, deploy.

**Important:** update the API's `CLIENT_URL` to the deployed frontend URL and restart the API. Otherwise the browser's API calls are blocked by CORS.

---

## 5. First deployment

1. Deploy MongoDB, the API and the frontend.
2. Start the API once with `SEED_ON_START=true` (or run `npm run seed`). This creates the admin account, website settings, pricing, and demo content.
3. Sign in at `https://www.yourdomain.com/admin/login`.
4. Immediately change the admin password in **Admin → Website Settings → Admin account**.
5. Replace demo content and pricing in the admin panel.
6. Set `SEED_ON_START=false` and redeploy the API.
7. Test the estimator, PDF download, WhatsApp button and contact form from the deployed site.

---

## 6. Backups

**MongoDB Atlas:** enable automatic snapshots (or use `mongodump` on a schedule).

```bash
mongodump --uri="mongodb+srv://..." --out=/backups/secureview-$(date +%F)
```

**Self-hosted MongoDB:**

```bash
mongodump --db secureview --out /backups/secureview-$(date +%F)
tar -czf /backups/uploads-$(date +%F).tar.gz /var/www/secureview/server/uploads
```

Keep at least 14 daily backups off-server. Test a restore at least once:

```bash
mongorestore --uri="mongodb://..." /backups/secureview-2026-01-01
```

---

## 7. Security hardening

- Use a unique 64+ character `JWT_SECRET`; never commit `.env`.
- Serve both apps over HTTPS only.
- Restrict `CLIENT_URL` to your real frontend origin(s).
- Keep MongoDB behind a firewall / Atlas IP allow-list.
- Change the seeded admin password immediately.
- Keep the login rate limiter enabled.
- Do not enable `dangerouslyAllowSVG` for remote images; uploads are already restricted to JPG/PNG/WEBP.
- Consider httpOnly-cookie auth (the API already accepts a `token` cookie) if you need stronger token protection.
- Rotate credentials if a device is lost; JWT expiry is 7 days by default.

---

## 8. Performance

- The frontend pre-renders static pages and server-renders content pages with `Cache-Control` handled by the host.
- All images use `next/image` for local assets and lazy loading for uploaded/SVG assets.
- Add a CDN in front of the frontend and `/uploads` for best results.
- MongoDB indexes are defined on the frequently queried fields (quotations, leads, projects, services).

---

## 9. Troubleshooting

| Problem | Fix |
| --- | --- |
| API exits on Windows with code `3221225785` / VC runtime error | The local MongoDB binary is incompatible with Windows 10. Set `MONGOMS_VERSION=7.0.14` in `server/.env`, or install MongoDB / use Atlas. |
| First API start hangs | The local MongoDB runtime is downloading a binary. Wait, or set `MONGODB_URI`. |
| `Unable to acquire lock` in `.mongo-data` | A previous mongod did not shut down. Stop the API, delete `server/.mongo-data/mongod.lock`, restart. |
| Browser API calls fail with CORS | Add the exact frontend origin to `CLIENT_URL` on the API and restart it. |
| Images from admin uploads are broken | The `<img>` URLs are prefixed with the API origin. Ensure the API is reachable and `/uploads` is served. |
| PDF download 404 | The quotation token is part of the URL; use the link returned by the API. Admin downloads use the protected endpoint. |
| Admin login bounces back to login | Token expired or `JWT_SECRET` changed. Sign in again. |
| Port already in use | Change `PORT` (server) or run `next dev -p 3001` (client). |

---

## 10. Acceptance criteria map

| Requirement | Implementation |
| --- | --- |
| Premium design, white + navy identity | Tailwind design system, custom SVG art, responsive sections |
| Project showcase instead of e-commerce | Projects list/detail, solutions, packages, no cart/checkout |
| Online estimator with real math | 7-step wizard with multi-type camera mix, DB pricing, server-authoritative calculation |
| PDF quotation generation | PDFKit quotation with equipment, breakdown, GST, validity, terms |
| WhatsApp enquiries | Floating button + quotation/WhatsApp handoff links |
| Admin management | 14 admin screens covering content, pricing, quotations, leads, messages, reports, settings |
| Fully responsive | Mobile-first Tailwind layouts verified in browser |
| Complete source + docs | This repository, README and this deployment guide |
