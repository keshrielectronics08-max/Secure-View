# VPS Deployment (SecureView)

This folder contains a complete production stack for a VPS:

| Container | Purpose |
| --- | --- |
| `mongo` | MongoDB 7 with a persistent volume |
| `api` | Express API (built from `server/`) |
| `client` | Next.js website + admin panel (built from `client/`) |
| `caddy` | Reverse proxy with automatic HTTPS |

Everything is served from **one domain**: the website at `/`, the API at `/api`, and uploaded images at `/uploads`.

---

## Requirements

- A VPS with Ubuntu/Debian (2 GB RAM recommended)
- Docker + Docker Compose plugin
- A domain name (recommended for HTTPS) with an **A record** pointing to the VPS IP
- Ports **80** and **443** open

---

## 1. Point your domain

At your domain provider, add:

| Type | Name | Value |
| --- | --- | --- |
| A | `@` (or `www`) | your VPS public IP |

Wait for DNS to propagate (`ping yourdomain.com`).

---

## 2. Install Docker on the VPS

```bash
sudo apt update && sudo apt upgrade -y
curl -fsSL https://get.docker.com | sh
sudo usermod -aG docker $USER
newgrp docker
docker --version
docker compose version
```

Open the firewall ports:

```bash
sudo ufw allow OpenSSH
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw enable
```

---

## 3. Upload the project

Using git (recommended):

```bash
git clone <your-repository-url> /var/www/secureview
cd /var/www/secureview
```

Or from your computer with rsync/scp (skip heavy folders):

```bash
rsync -av --exclude node_modules --exclude .next --exclude .mongo-data \
  ./secureview/ user@YOUR_VPS_IP:/var/www/secureview/
```

---

## 4. Configure environment

```bash
cd /var/www/secureview/deploy
cp .env.example .env
nano .env
```

Set at minimum:

```env
DOMAIN=yourdomain.com
JWT_SECRET=<long random string>
ADMIN_EMAIL=admin@yourdomain.com
ADMIN_PASSWORD=<strong password>
SEED_ON_START=true
CLIENT_URL=https://yourdomain.com
NEXT_PUBLIC_API_URL=https://yourdomain.com/api
NEXT_PUBLIC_SITE_URL=https://yourdomain.com
```

> No domain yet? Set `DOMAIN=:80` and use `http://YOUR_VPS_IP` for the three URL values. HTTPS is strongly recommended for the admin login, so a domain is worth it.

---

## 5. Start the stack

```bash
docker compose up -d --build
docker compose ps
docker compose logs -f caddy
```

Caddy will obtain a TLS certificate automatically once DNS points to the server.

Open:

- Website: `https://yourdomain.com`
- Admin: `https://yourdomain.com/admin/login`

---

## 6. First-run steps

1. Sign in with `ADMIN_EMAIL` / `ADMIN_PASSWORD` from `deploy/.env`.
2. Change the admin password in **Admin → Website Settings → Admin account**.
3. Update business details, pricing and content.
4. After content is seeded, disable seeding:

```bash
cd /var/www/secureview/deploy
nano .env       # SEED_ON_START=false
docker compose up -d
```

---

## 7. Day-to-day commands

```bash
# Status
docker compose ps

# Logs
docker compose logs -f api client caddy

# Restart one service
docker compose restart api

# Rebuild after a code update
cd /var/www/secureview && git pull
cd deploy && docker compose up -d --build

# Stop everything (data stays in volumes)
docker compose down

# Stop and delete all data (careful!)
docker compose down -v
```

> `NEXT_PUBLIC_API_URL` is baked into the frontend at build time. If you change it, rebuild with `docker compose up -d --build`.

---

## 8. Backups

MongoDB:

```bash
cd /var/www/secureview/deploy
docker compose exec -T mongo mongodump --db secureview --archive --gzip > "mongo-$(date +%F).gz"
```

Uploaded images:

```bash
docker run --rm -v secureview_uploads_data:/data -v "$PWD":/backup alpine \
  tar czf "/backup/uploads-$(date +%F).tar.gz" -C /data .
```

Restore:

```bash
cat mongo-2026-01-01.gz | docker compose exec -T mongo mongorestore --archive --gzip
docker run --rm -v secureview_uploads_data:/data -v "$PWD":/backup alpine \
  sh -c "tar xzf /backup/uploads-2026-01-01.tar.gz -C /data"
```

Copy backups off the VPS regularly. `docker volume ls` shows the exact volume names.

---

## 9. Troubleshooting

| Problem | Fix |
| --- | --- |
| Caddy cannot get a certificate | DNS must point to the VPS and ports 80/443 must be open. Check `docker compose logs caddy`. |
| API keeps restarting | `JWT_SECRET` or `CLIENT_URL` missing, or Mongo not ready. Check `docker compose logs api`. |
| Admin login fails | Credentials are only seeded when no admin exists. Use the original seeded password, or change it from the admin panel. |
| Uploaded images show broken | Confirm the `uploads_data` volume is mounted and `/uploads/*` is routed to the API. |
| Port 80 already in use | Stop Apache/Nginx on the host: `sudo systemctl stop apache2 nginx`. |
| Website loads but API fails | `NEXT_PUBLIC_API_URL` must match the public URL exactly, then rebuild the client. |
| `client` build fails | Run `npm --prefix client run build` locally to see the error. |

---

## 10. Security checklist

- [ ] Strong `JWT_SECRET` and admin password
- [ ] HTTPS enabled (domain configured)
- [ ] Admin password changed after first login
- [ ] `SEED_ON_START=false` after setup
- [ ] MongoDB is not exposed outside Docker (this compose does not publish 27017)
- [ ] Backups scheduled and stored off-server
- [ ] VPS firewall allows only SSH, 80 and 443
- [ ] SSH key login, password login disabled

---

## Alternative: without Docker

`docs/DEPLOYMENT.md` in the project root also describes a PM2 + Nginx setup if you prefer running Node directly on the VPS.
