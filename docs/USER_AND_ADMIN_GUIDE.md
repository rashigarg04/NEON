# NEON – User & Administrator Guide

This guide explains how Buyers, Suppliers, and Administrators use the **NEON International Export & Import Marketplace**.

---

## 1. Buyer Guide

1. **Create Account / Sign In:**
   - Click **Create Account** or **Sign In** in the top utility bar, choose the **Buyer** role, and sign in with your email and password.
2. **Discover & Filter Products:**
   - Use the **Smart Search** bar on `/` or `/products` to search by keyword, category, image upload, document upload, or AI natural-language mode.
   - Filter by category, origin country, supplier country, verification status, price range, and maximum MOQ.
   - Select your preferred display currency from the top utility bar (converted prices are clearly marked as estimates alongside the original product currency).
3. **Compare Products & Inspect Suppliers:**
   - Open any product (`/products/:id`) to review technical specifications, HS code, packaging, MOQ, indicative price, and AI product insights.
   - Visit `/suppliers` or `/suppliers/:slug` to inspect a supplier's country of operation, capabilities, and database-backed verification badge.
4. **Submit Enquiries, Review Quotations & Message Suppliers:**
   - Submit an enquiry from a product page or **Request a Quote** modal with quantity, destination country, and requirements.
   - Track enquiries, exchange messages with suppliers, and accept/reject quotations on `/enquiries`.
5. **Create & Track Orders:**
   - Initiate an order request from `/orders` or an accepted enquiry, track status transitions (`Requested` → `Confirmed` → `Processing` → `Shipped` → `Delivered`), view shipment details, and download order trade documents.
6. **Analytics & Notifications:**
   - View your enquiry/order metrics and export CSV reports on `/analytics`.
   - Use the bell icon in the header to view notifications, mark them read, and manage notification preferences.

---

## 2. Supplier Guide

1. **Supplier Onboarding & Verification:**
   - Register with the **Supplier** role, complete your company profile on `/dashboard`, and upload verification/compliance documents on `/verification`.
   - Verification status (`unverified`, `pending`, `verified`) is controlled by administrator review of uploaded evidence.
2. **Manage Products:**
   - On `/dashboard`, create, edit, or delete products with HS codes, MOQ, indicative pricing, and specifications.
   - Use the **AI Description Generator** to draft descriptions/keywords and review/edit them before saving.
3. **Respond to Enquiries & Send Quotations:**
   - Open `/enquiries` to view buyer requirements, reply in the enquiry message thread, submit or revise formal quotations, and update enquiry status.
4. **Fulfill Orders, Shipments & Trade Documents:**
   - On `/orders`, confirm order requests, advance permitted statuses (`Under Review` → `Confirmed` → `Processing` → `Shipped` → `Delivered`), create shipment records, and upload Commercial Invoices, Packing Lists, Certificates of Origin, or Shipping Documents.
5. **Supplier Analytics & Organization:**
   - View product, enquiry, and order analytics + CSV exports on `/analytics`.
   - Manage company team members on `/organization`.

---

## 3. Administrator Guide

1. **Admin Analytics & Platform Overview (`/admin/analytics`):**
   - View platform-wide counts for users, buyers, suppliers, verified suppliers, pending verifications, products, enquiries, and orders.
   - Export authorized CSV reports (`enquiries`, `orders`, `products`, `suppliers`) with formula-injection protection.
2. **Supplier Verification Review (`/verification`):**
   - Inspect submitted supplier documents and approve or reject verification requests.
3. **Product Moderation, Trade Documents & Bulk Import (`/admin/analytics`):**
   - Toggle product publication approval, review trade document statuses, and import categories via validated CSV upload.
4. **Audit Logs:**
   - Inspect security and business activity events (`auth.register`, `order.status_updated`, verification actions, etc.) in the admin audit log viewer.
