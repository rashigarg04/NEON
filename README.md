# NEON — International B2B Export-Import Marketplace

NEON is a full-stack MERN (MongoDB, Express.js, React.js, Node.js) B2B international export-import marketplace built across Phases 1–16. It supports global product discovery, verified supplier onboarding, buyer-supplier enquiries, quotations, REST messaging, order lifecycle management, trade documentation, shipment tracking, multi-currency estimates, AI marketplace assistance, analytics, CSV reporting, organization management, and audit logging.

---

## 1. Technology Stack

- **Frontend:** React 18, Vite 6, Tailwind CSS v4, React Router DOM v7, Axios, Lucide React
- **Backend:** Node.js, Express.js 4, Mongoose 8, JWT (`httpOnly` cookie `neon_token`), bcryptjs, Multer, cookie-parser, cors, dotenv
- **Database:** MongoDB (local or MongoDB Atlas)
- **Testing:** Node.js native test runner (`node --test src/test/*.js`) & Vite production bundler

---

## 2. Repository Structure

```text
NEON/
├── client/                         # React + Vite + Tailwind CSS frontend
│   ├── public/_redirects           # Netlify SPA rewrite rules
│   ├── vercel.json                 # Vercel SPA rewrite rules
│   └── src/
│       ├── assets/
│       ├── components/             # Reusable UI, search, product, order, AI & trade components
│       ├── data/                   # Navigation, categories, and static config
│       ├── hooks/                  # Custom hooks (e.g. jump-to-section)
│       ├── layouts/                # MainLayout (Navbar, Footer, Auth/Quote modals, Assistant)
│       ├── pages/                  # Lazy-loaded route pages (12 routes)
│       ├── services/               # Axios API client & domain service helpers
│       ├── utils/                  # Currency formatting & client helpers
│       ├── App.jsx
│       └── main.jsx
├── server/                         # Express + Mongoose backend
│   └── src/
│       ├── config/                 # env.js, db.js
│       ├── controllers/            # Category, product search/discovery/showcase, supplier, enquiry, health
│       ├── data/                   # Seed/demo fallback datasets
│       ├── middleware/             # auth.js, security.js, upload.js, errorHandler.js, notFound.js
│       ├── models/                 # 17 Mongoose schemas
│       ├── routes/                 # 23 mounted API route modules under /api
│       ├── services/               # Business logic (AI gateway, analytics, reports, audit, notifications)
│       ├── test/                   # Automated unit, security, API, and E2E workflow tests
│       ├── utils/                  # Normalizers, seed scripts, status helpers
│       ├── app.js
│       └── server.js
└── docs/
    ├── DATABASE_BACKUP_RECOVERY.md # mongodump / mongorestore runbook
    ├── DEPLOYMENT_AND_MAINTENANCE.md
    └── USER_AND_ADMIN_GUIDE.md
```

---

## 3. Database Schema Overview (`server/src/models/`)

1. `User` — Accounts (`buyer`, `supplier`, `admin`), bcrypt password hashes, notification preferences.
2. `Organization` — Company-level profiles, member roles, and email invitations.
3. `Supplier` — Supplier profiles, countries of operation, capabilities, and verification status (`unverified`, `pending`, `verified`, `rejected`).
4. `SupplierDocument` — Verification & compliance documents uploaded by suppliers.
5. `Category` — 16 mandatory international trade categories with unique slugs and subcategories.
6. `Product` — Products with HS codes, technical specs, MOQ, indicative pricing, origin, and publication approval.
7. `Enquiry` — Buyer enquiries linked to products/suppliers with status history.
8. `Quotation` — Supplier quotations and buyer-supplier revision/acceptance workflow.
9. `Message` — Enquiry-scoped buyer-supplier messages with `readBy` tracking.
10. `Order` — Order requests with status history (`Requested` → `Under Review` → `Confirmed` → `Processing` → `Shipped` → `Delivered` / `Cancelled`) and shipping/billing addresses (`Address` schema).
11. `Shipment` — Order-linked shipments, carriers, shipping methods, and dispatch/delivery status.
12. `TradeDocument` — Order-linked trade documents (Commercial Invoice, Proforma Invoice, Packing List, Purchase Order, Certificate of Origin, Shipping Doc) with magic-byte validation.
13. `ComplianceReference` — HS code and destination compliance reference records.
14. `ExchangeRate` — Cached currency conversion rates with timestamps and fallback support.
15. `Notification` — In-app notifications with read/unread state.
16. `AuditLog` — Immutable security & business event audit trail (no secrets/passwords logged).

---

## 4. Mounted Backend APIs (`/api`)

| Prefix | Purpose |
| --- | --- |
| `/api/health` | Server & MongoDB health check |
| `/api/auth` | Register, login, logout, session restore (`/me`) |
| `/api/categories` | 16 trade categories & subcategories |
| `/api/products` | Discovery (`/discover`), search, suggestions, AI/image/doc search, showcases, collections, single product |
| `/api/suppliers` | Public supplier directory, profiles, and supplier products |
| `/api/verification` | Supplier verification submissions & admin review |
| `/api/documents` | Supplier verification/compliance documents |
| `/api/dashboard` | Supplier product & profile management |
| `/api/enquiries` | Public/product sourcing enquiries |
| `/api/my-enquiries` | Authenticated buyer/supplier enquiry management & messaging |
| `/api/quotations` | Quotation creation, revision, and acceptance/rejection |
| `/api/orders` | Order request creation, retrieval, and role-validated status transitions |
| `/api/shipments` | Order shipment creation & status updates |
| `/api/trade-documents` | Order trade document upload, download, and admin status review |
| `/api/compliance` | HS code & destination compliance references |
| `/api/currency` | Exchange rates & indicative currency conversion |
| `/api/notifications` | In-app notification feed, preferences, mark-read |
| `/api/ai` | Marketplace assistant, enquiry assist, description generator, product/supplier insights |
| `/api/analytics` | Buyer, supplier, and admin analytics summaries |
| `/api/reports` | JSON & CSV-escaped reports (`enquiries`, `orders`, `products`, `suppliers`) |
| `/api/organizations` | Organization profile, members, and invitations |
| `/api/audit-logs` | Admin audit log viewer |
| `/api/admin` | Admin overview, product publication moderation, category CSV import |

---

## 5. Frontend Routes (`client/src/App.jsx`)

- `/` — Home (Navbar, Hero, Smart Search, 16 Categories, Product Showcases, Verified Suppliers, Global Sourcing, Trade Collections)
- `/products` — Full product discovery & filtering
- `/products/:id` — Product detail, specifications, AI insights, and sourcing enquiry
- `/suppliers` & `/suppliers/:slug` — Supplier directory and supplier profile
- `/verification` — Supplier verification & admin verification review
- `/dashboard` — Supplier product & profile management
- `/enquiries` — Buyer/supplier enquiries, quotations, and messaging
- `/orders` — Order lifecycle, shipments, and trade documents
- `/analytics` — Buyer/supplier analytics & CSV report exports
- `/admin/analytics` — Admin analytics, platform moderation, audit logs, and CSV import
- `/organization` — Organization & team member management

---

## 6. Security Implementation

- **Authentication:** `httpOnly` JWT cookies (`neon_token`, HS256), `bcryptjs` password hashing (cost 12), and rate-limited login/register endpoints.
- **Authorization & IDOR Prevention:** `requireAuth` & `requireRole(...)` middleware plus ownership scoping on enquiries, messages, orders, shipments, trade documents, and notifications.
- **HTTP & Input Hardening:** `Content-Security-Policy`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, disabled `X-Powered-By`, global rate limiter, NoSQL operator sanitization, magic-byte file upload validation, AI PII redaction, and CSV formula-injection escaping.

---

## 7. Local Setup & Testing

```bash
# 1. Copy environment templates and configure local values
cp server/.env.example server/.env
cp client/.env.example client/.env

# 2. Install dependencies
npm install --prefix server
npm install --prefix client

# 3. Start backend (http://localhost:5000) and frontend (http://localhost:5173)
npm run dev --prefix server
npm run dev --prefix client
```

### Automated Tests & Production Build

```bash
# Run backend unit, security, API, and E2E workflow tests (16 tests)
npm test --prefix server

# Build frontend production bundle (client/dist)
npm run build --prefix client
```

---

## 8. Additional Documentation

- **User & Admin Guide:** [docs/USER_AND_ADMIN_GUIDE.md](./docs/USER_AND_ADMIN_GUIDE.md)
- **Deployment & Maintenance:** [docs/DEPLOYMENT_AND_MAINTENANCE.md](./docs/DEPLOYMENT_AND_MAINTENANCE.md)
- **Database Backup & Recovery:** [docs/DATABASE_BACKUP_RECOVERY.md](./docs/DATABASE_BACKUP_RECOVERY.md)
