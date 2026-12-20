# Free Public Deployment (Vercel + Render + MongoDB Atlas)

> **No Render?** Deploy the API as a second Vercel project: Root Directory `server`, then set `NEXT_PUBLIC_API_URL` to that project's URL + `/api`. The included `server/vercel.json` routes every request to the Express app.

This guide puts SecureView online with free tiers and no VPS:

| Part | Service | Free tier |
| --- | --- | --- |
| Website + admin | Vercel (Hobby) | Yes |
| API | Render (Web Service) | Yes, sleeps when idle |
| Database | MongoDB Atlas (M0) | Yes, 512 MB |

> Free-tier limits change. Check each provider's pricing page before deploying.
> Vercel's Hobby plan is intended for personal/non-commercial projects. A commercial business site may require the Pro plan under Vercel's terms.

Admin-uploaded images are stored **inside MongoDB**, so they survive Render restarts and redeploys.

---

## 0. Push the code to GitHub

```bash
cd secureview
git init
git add .
git commit -m "SecureView"
git remote add origin https://github.com/<you>/secureview.git
git push -u origin main
```

`.gitignore` already excludes `node_modules`, `.env`, `.next`, `.mongo-data` and uploads.

---

## 1. MongoDB Atlas (database)

1. Sign up at [mongodb.com/atlas](https://www.mongodb.com/atlas) and create a **free M0** cluster.
2. **Database Access** → add a user with a strong password.
3. **Network Access** → allow `0.0.0.0/0` (Render free instances have changing IPs). Keep the DB password strong.
4. **Connect → Drivers** and copy the connection string. Add the database name:
   ```
   mongodb+srv://USER:PASSWORD@cluster0.xxxxx.mongodb.net/secureview?retryWrites=true&w=majority
   ```

---

## 2. Render (API)

1. Sign up at [render.com](https://render.com), connect GitHub.
2. **New → Web Service**, pick the repository.
3. Settings:
   - **Root Directory:** `server`
   - **Runtime:** Node
   - **Build Command:** `npm ci && npm run build`
   - **Start Command:** `npm start`
   - **Instance Type:** Free
   - **Health Check Path:** `/api/health`
4. Environment variables:

   | Key | Value |
   | --- | --- |
   | `NODE_ENV` | `production` |
   | `MONGODB_URI` | your Atlas connection string |
   | `JWT_SECRET` | long random secret |
   | `ADMIN_EMAIL` | admin@yourdomain.com |
   | `ADMIN_PASSWORD` | strong password |
   | `SEED_ON_START` | `true` (first deploy only) |
   | `CLIENT_URL` | your Vercel URL (add after step 3) |

5. Deploy and wait for **Live**. Your API URL looks like:
   ```
   https://secureview-api.onrender.com
   ```
   Check `https://secureview-api.onrender.com/api/health`.

> Free Render services sleep after inactivity. The first request can take 30-60 seconds.

You can also use the included `render.yaml` blueprint (**New → Blueprint**).

---

## 3. Vercel (website + admin)

1. Sign up at [vercel.com](https://vercel.com) with GitHub.
2. **Add New → Project**, import the repository.
3. Settings:
   - **Root Directory:** `client`
   - **Framework Preset:** Next.js
   - **Build Command:** `npm run build`
4. Environment variables:

   | Key | Value |
   | --- | --- |
   | `NEXT_PUBLIC_API_URL` | `https://secureview-api.onrender.com/api` |
   | `API_URL` | `https://secureview-api.onrender.com/api` |
   | `NEXT_PUBLIC_SITE_URL` | `https://your-app.vercel.app` |

5. Deploy. Your site is at `https://your-app.vercel.app`.

> `NEXT_PUBLIC_API_URL` is baked in at build time. If the Render URL changes, update this variable and redeploy.

---

## 4. Connect CORS

On Render, set `CLIENT_URL` to your exact Vercel origin, e.g.:

```
https://your-app.vercel.app
```

Save and restart the API. Otherwise the browser will block API calls.

---

## 5. First login

1. Open `https://your-app.vercel.app/admin/login`.
2. Sign in with `ADMIN_EMAIL` / `ADMIN_PASSWORD`.
3. Change the password in **Website Settings → Admin account**.
4. Update business details, products, pricing and content.
5. On Render set `SEED_ON_START=false` and redeploy, so demo content is not re-checked on every boot (the seed is idempotent, but this keeps startup clean).

---

## 6. Custom domain (optional)

- **Vercel:** Project → Settings → Domains → add `www.yourdomain.com` and follow the DNS instructions.
- If the frontend domain changes, update `CLIENT_URL` on Render and `NEXT_PUBLIC_SITE_URL` on Vercel, then redeploy.

---

## 7. Updating the site

```bash
git add .
git commit -m "Update"
git push
```

Render and Vercel redeploy automatically.

---

## 8. Limitations of the free stack

- Render free API sleeps when idle → slow first request.
- MongoDB Atlas M0 has 512 MB storage (product images count toward this).
- Vercel Hobby has bandwidth/function limits and is aimed at non-commercial use.
- No custom email sending is configured; WhatsApp and the contact form work as designed.

For a permanently awake deployment, the VPS Docker setup in `deploy/` remains the better option.
