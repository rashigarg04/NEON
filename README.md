# NEON — International B2B Export-Import Marketplace

Full-stack MERN workspace initialized for **Phase 1: Project Setup**.

## Repository Structure

```text
NEON/
├── client/                  # React + Vite + Tailwind CSS frontend
│   └── src/
│       ├── assets/
│       ├── components/
│       ├── context/
│       ├── data/
│       ├── hooks/
│       ├── layouts/
│       ├── pages/
│       ├── services/
│       ├── utils/
│       ├── App.jsx
│       ├── index.css
│       └── main.jsx
└── server/                  # Node.js + Express + Mongoose backend
    └── src/
        ├── config/
        ├── controllers/
        ├── middleware/
        ├── models/
        ├── routes/
        ├── services/
        ├── utils/
        ├── app.js
        └── server.js
```

## Quick Start

### 1. Environment Variables

Copy the example files before running with a live database or custom URLs:

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

Update `MONGODB_URI` in `server/.env` with your MongoDB Atlas or local MongoDB connection string.

### 2. Start Backend

```bash
cd server
npm install
npm run dev
```

Health check: `GET http://localhost:5000/api/health`

### 3. Start Frontend

```bash
cd client
npm install
npm run dev
```

Application URL: `http://localhost:5173`
