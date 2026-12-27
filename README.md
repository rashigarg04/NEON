# NEON — International B2B Export-Import Marketplace

Full-stack MERN B2B Export & Import Marketplace implementing Phases 1–10:
global navigation, smart search (text, category, image upload, document upload, AI keyword-fallback), 16 seeded trade categories, product showcases, verified supplier onboarding & documents, buyer enquiries, REST messaging, order management, and in-app notifications.

## Repository Structure

```text
NEON/
├── client/                  # React + Vite + Tailwind CSS frontend
│   ├── vercel.json          # SPA rewrite rules for production routing
│   └── src/
└── server/                  # Node.js + Express + Mongoose backend
    └── src/
```

## Local Development

### 1. Environment Variables

Copy the example files and configure real local/Atlas values:

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

Required in `server/.env`:
- `MONGODB_URI` — MongoDB Atlas or local MongoDB connection string
- `JWT_SECRET` — Long random secret for signing `neon_token` cookies
- `CLIENT_URL` — Frontend origin (default `http://localhost:5173`)

### 2. Start Backend & Frontend

```bash
# Terminal 1: Backend (http://localhost:5000)
cd server
npm install
npm run dev

# Terminal 2: Frontend (http://localhost:5173)
cd client
npm install
npm run dev
```

Health check: `GET http://localhost:5000/api/health`

---

## Production Deployment Guide

### 1. Database (MongoDB Atlas)
1. Create a MongoDB Atlas cluster and database user.
2. Restrict network access to your backend host IPs (or Atlas VPC peering).
3. Copy the connection string into `MONGODB_URI`.

### 2. Backend (Render / Railway / Node Host)
- **Root directory:** `server`
- **Build command:** `npm install`
- **Start command:** `npm start`
- **Environment variables:**
  - `NODE_ENV=production`
  - `PORT=5000` (or platform-assigned port)
  - `MONGODB_URI=<your-atlas-uri>`
  - `JWT_SECRET=<strong-64-char-random-secret>`
  - `CLIENT_URL=https://<your-frontend-domain>` (comma-separated if multiple)
- Verify after deploy: `GET https://<your-backend-domain>/api/health` returns `status: "ok"` and `database.status: "connected"`.

### 3. Frontend (Vercel / Netlify)
- **Root directory:** `client`
- **Build command:** `npm run build`
- **Output directory:** `dist`
- **Environment variables:**
  - `VITE_API_BASE_URL=https://<your-backend-domain>/api`
- `client/vercel.json` is included so React Router paths (`/products`, `/enquiries`, `/orders`, `/dashboard`, `/verification`, `/suppliers`) resolve cleanly on refresh.
