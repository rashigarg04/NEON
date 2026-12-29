# NEON – Deployment, Smoke Testing & Maintenance Guide

This guide describes how to deploy, verify, and maintain **NEON (International Export & Import Marketplace)** using its actual stack:
- **Frontend:** React + Vite (`client/`) → Vercel or Netlify
- **Backend:** Node.js + Express (`server/`) → Render or Railway
- **Database:** MongoDB → MongoDB Atlas

> **Important:** No live deployment URLs are assumed or claimed here. Replace placeholder URLs with your actual deployed domains after provisioning your hosting accounts.

---

## 1. Production Database Setup (MongoDB Atlas)

1. Create a MongoDB Atlas cluster and a dedicated database (e.g., `neon`).
2. Create a least-privilege database user (`readWrite` on the `neon` database only — do not use an organization/project owner key).
3. Restrict Network Access to your backend host's outbound IP ranges (or `0.0.0.0/0` only if your host uses dynamic IPs, paired with strong credentials).
4. Copy the SRV connection string into `MONGODB_URI` in your backend host's secret environment variables.
5. (Optional initial categories/demo products): Only if you intentionally want initial category records in a fresh database, run:
   - `npm run seed:categories --prefix server`
   - Do **not** run `seed:products` into a live production database unless demonstration data is explicitly desired.
6. Follow [DATABASE_BACKUP_RECOVERY.md](./DATABASE_BACKUP_RECOVERY.md) before any manual maintenance.

---

## 2. Backend Deployment (Render / Railway)

- **Root Directory:** `server`
- **Install Command:** `npm install`
- **Start Command:** `npm start` (`node src/server.js`)
- **Health Check Path:** `/api/health`

### Required Backend Environment Variables
Set these in your hosting dashboard (never commit `.env` to Git):
- `PORT`: Provided automatically by Render/Railway (defaults to `5000`).
- `NODE_ENV`: `production` (enables `secure: true` and `sameSite: 'none'` cookies for cross-origin HTTPS).
- `MONGODB_URI`: Your MongoDB Atlas connection string.
- `JWT_SECRET`: A 64+ character random hex string (`node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`).
- `CLIENT_URL`: Exact comma-separated frontend origin(s), e.g. `https://your-frontend.vercel.app,https://www.yourdomain.com` (no trailing slash).
- Optional: `AI_PROVIDER`, `AI_API_KEY`, `AI_MODEL`, `IMAGE_RECOGNITION_API_KEY`, `MAX_IMAGE_SIZE_MB` (`5`), `MAX_DOCUMENT_SIZE_MB` (`10`), `EXCHANGE_RATE_API_URL`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`.

### Verify Backend Health
Visit `https://<your-backend-domain>/api/health` and confirm HTTP `200` with `"success": true` and `"database": { "status": "connected" }`.

---

## 3. Frontend Deployment (Vercel / Netlify)

- **Root Directory:** `client`
- **Build Command:** `npm run build` (`vite build`)
- **Output Directory:** `dist`
- **SPA Routing:** Already configured via [client/vercel.json](../client/vercel.json) (Vercel) and [client/public/_redirects](../client/public/_redirects) (Netlify).

### Required Frontend Environment Variables
- `VITE_API_BASE_URL`: `https://<your-backend-domain>/api`
- `VITE_APP_NAME`: `NEON`

---

## 4. Custom Domain, DNS & HTTPS

1. **Frontend Domain (e.g., `app.yourdomain.com`):** Add the custom domain in Vercel/Netlify, create the requested `CNAME` or `A` record at your DNS provider, and wait for automatic TLS/SSL provisioning.
2. **Backend Domain (e.g., `api.yourdomain.com`):** Add the custom domain in Render/Railway, configure the `CNAME` record, and verify HTTPS is active.
3. **Update CORS & Frontend API URL:**
   - Set `CLIENT_URL=https://app.yourdomain.com` on the backend.
   - Set `VITE_API_BASE_URL=https://api.yourdomain.com/api` on the frontend and trigger a rebuild.
   - Because authentication uses `httpOnly` cookies (`neon_token`), both frontend and backend must be served over **HTTPS** when `NODE_ENV=production`.

---

## 5. Production Smoke-Testing Checklist

Run these checks against your live URLs using dedicated test accounts:

1. **Health & Security Headers:** `GET /api/health` returns `200`, `database.status === "connected"`, and `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Content-Security-Policy`.
2. **Homepage & Discovery:** Categories, Featured/Popular/Trending/New Arrivals, Search, and Country/Price/MOQ filters load without console errors.
3. **Authentication & RBAC:** Register a test buyer and test supplier, sign in, refresh the page (session persists via cookie), sign out, and confirm protected routes reject unauthenticated requests (`401`).
4. **Supplier & Product Workflows:** Create/edit a product in Supplier Dashboard, view Supplier Profile, and verify admin verification workflow with an admin account.
5. **Enquiries, Quotations & Messaging:** Submit an enquiry as buyer, respond/send quotation as supplier, exchange messages, and verify unread indicators.
6. **Orders, Shipments & Trade Documents:** Create an order request, transition status as supplier, create shipment record, and upload/download a trade document.
7. **Notifications, Currency, AI & Analytics:** Verify notification bell unread count & mark-as-read, currency selector conversion, AI assistant/insights, and Buyer/Supplier/Admin analytics + CSV export.
8. **Mobile Responsiveness:** Check Navbar, category dropdown, search, product cards, modals, and dashboard tables on mobile width (`375px`) with zero horizontal overflow.

---

## 6. Error Monitoring, Logs & Maintenance

- **Logs:** Monitor backend stdout/stderr in Render/Railway (`[ERROR]`, `[DB]`, `[NOTIFY]`, `[AUDIT]`). Sensitive tokens and passwords are never logged.
- **Common Deployment Errors:**
  - *CORS blocked:* Ensure `CLIENT_URL` matches the exact `https://` frontend origin (no trailing slash).
  - *Login cookie not persisting:* Ensure `NODE_ENV=production` on the backend and both frontend & backend use `https://`.
  - *404 on page refresh:* Confirm `client/vercel.json` or `client/public/_redirects` is included in the frontend deployment.
  - *503 on `/api/auth/login`:* Confirm `JWT_SECRET` and `MONGODB_URI` are set in backend env vars.
- **Restarts & Dependency Updates:** Run `npm test --prefix server` and `npm run build --prefix client` before deploying updates; review `npm audit` periodically and restart the backend service from your host dashboard if needed.
- **Backups:** Follow [DATABASE_BACKUP_RECOVERY.md](./DATABASE_BACKUP_RECOVERY.md).
