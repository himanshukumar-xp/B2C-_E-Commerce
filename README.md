# Nexus Luxe — Full-Stack B2C E-Commerce Platform

> **Nexus E-Commerce** (storefront brand: *Nexus Luxe*) is a full-stack **MERN** e-commerce
> application with a React shopping experience, a secure Express REST API, MongoDB data,
> JWT authentication, a two-step checkout with a **demo payment gateway**, and order
> tracking / cancellation with inventory restoration.

Repository: https://github.com/himanshukumar-xp/B2C-_E-Commerce.git

---

## Table of Contents

1. [Overview](#overview)
2. [Features](#features)
3. [Technology Stack](#technology-stack)
4. [Architecture](#architecture)
5. [Project Structure](#project-structure)
6. [Prerequisites](#prerequisites)
7. [Getting Started (Installation & Setup)](#getting-started-installation--setup)
8. [Environment Variables](#environment-variables)
9. [Demo Accounts](#demo-accounts)
10. [Demo Payment Gateway](#demo-payment-gateway)
11. [Coupons, Pricing & SuperCoins](#coupons-pricing--supercoins)
12. [API Reference](#api-reference)
13. [Database Models](#database-models)
14. [Security Features](#security-features)
15. [Testing](#testing)
16. [Available Scripts](#available-scripts)
17. [Deployment Notes](#deployment-notes)
18. [Known Limitations & Notes](#known-limitations--notes)
19. [Troubleshooting](#troubleshooting)

---

## Overview

Nexus Luxe is a **B2C (business-to-consumer) e-commerce store** for premium tech and
lifestyle products — electronics, audio, wearables, gaming gear, fashion, and home &
living goods.

The stack is split into three runnable pieces managed from the repo root:

| Piece    | Folder     | Runs at                          | Purpose                                   |
|----------|------------|----------------------------------|-------------------------------------------|
| Frontend | `frontend/` | http://localhost:5173 (Vite dev) | React storefront, cart, checkout, profile |
| Backend  | `backend/`  | http://localhost:5000            | Express REST API (`/api/...`)             |
| Database | —          | Local embedded MongoDB by default | MongoDB via Mongoose; no separate install needed by default |

By default the backend needs **no separate MongoDB installation**: it starts a local
persistent embedded MongoDB engine (`mongodb-memory-server`, WiredTiger storage in
`backend/data/db/`), falling back to an in-memory engine if the persistent path fails.
You can also point `MONGO_URI` at any external MongoDB (e.g. MongoDB Atlas).

If the product catalog is empty at startup, the server **auto-seeds** demo users,
12 products, and a demo order (the same data as `npm run seed`).

---

## Features

### 🏠 Storefront & Home Page

- Hero section with calls to action, **Deals of the Day** banner with a live
  countdown timer, category exploration cards (with per-category product counts and
  a sample image from `/api/products/categories`), and a featured-products showcase.
- Tabbed product showcase: **Trending Drops / Flash Deals / New Arrivals / Top Rated**,
  filtered client-side from the fetched catalog.
- Promo banner in the navbar with a click-to-copy `SAVE20` coupon code.
- Dark / light theme toggle, persisted in `localStorage` (`nexus_theme`), defaulting
  to the visitor's `prefers-color-scheme` setting.

### 🔎 Catalog, Search & Filtering

- **Live search suggestions** in the navbar (fetches up to 5 matches from
  `/api/products?keyword=...` after 2+ characters, keyboard shortcut `Ctrl+K` / `/`,
  click-outside to close).
- **Shop page filters** (sidebar):
  - Category (All, Electronics, Audio & Sound, Wearables, Gaming, Fashion, Home & Living)
  - Max-price range slider (server-side `maxPrice`)
  - Minimum star rating (server-side `rating`)
  - In-stock only (server-side `inStock`)
  - Minimum discount % (applied client-side on the returned list)
  - "Nexus Assured" toggle (client-side: rating ≥ 4.0 + in stock)
  - Sort by: Newest, Popularity, Price Low→High, Price High→Low, Highest Rated
  - Reset / clear-all filters, skeleton loading cards, empty-state-retry UI
- Server-side keyword search across title, brand, description, and category, plus
  pagination (`page` / `limit`, max 100) on `GET /api/products`.

### 📦 Product Details & Reviews

- Product page with image gallery + thumbnails, title, brand, rating pill, price with
  discount strikethrough, stock-aware quantity selector, **Add to Cart** and **Buy Now**,
  and wishlist toggle.
- Tabs for **Specifications** (key/value specs), **Reviews**, and shipping info.
- Signed-in users can submit a 1–5 star review with a comment; one review per user
  per product, and the product's average `rating` / `numReviews` are recalculated.
- Sellers/customers can create listings from the **Add Product** page (title, category,
  brand, price, optional discount price, stock, image URLs with presets, description,
  dynamic spec rows, "featured" flag). Product update/delete are restricted to the
  product owner or an admin.

### 🛒 Cart, Wishlist & Save-for-Later

All cart state lives in React Context (`CartContext`) and is persisted in `localStorage`:

- Cart items with quantity updates (capped at available stock), removal, and clear-cart.
- **Save for Later** list — move items out of the cart and back in again.
- **Wishlist** — toggle from product cards/detail page, view in the navbar/profile.
- **Coupons** — `SAVE20` (20% off) and `NEXUS10` (10% off) codes (`applyCoupon`).
- **SuperCoins loyalty balance** (starts at 240, persisted) with per-order earned-coins
  calculation shown in the cart and navbar pill.

### 💳 Checkout & Demo Payment

- Two-step checkout progress flow:
  1. **Delivery address** form (name, phone, street, city, state, postal code, country),
     pre-filled from the signed-in user's profile where available. Submitting creates the
     order via `POST /api/orders`.
  2. **Secure Payment** step using the demo gateway.
- Demo payment methods: **Credit/Debit Card** (with a visual card preview and an
  "Autofill Demo Card" button — test card `4242 4242 4242 4242`), **UPI/QR**
  (QR-style panel + UPI ID input), **Net Banking** (bank picker), and
  **Cash on Delivery**. No real charge is made.
- Payment calls `POST /api/orders/:id/pay`, which marks the order paid/`Processing`,
  records the transaction, and decrements stock exactly once (duplicate payments are rejected).
- **Order Success** page shows the placed order with invoice printing
  (`window.print()`) and links to order tracking / continue shopping.

### 🧾 Orders, Tracking & Cancellation

- Order history in the **Profile page → My Orders** tab (`GET /api/orders/myorders`),
  with status badges (Pending → Processing → Shipped → Delivered / Cancelled).
- **Cancel an order** from the order list via a modal that captures a reason and
  comments (`POST /api/orders/:id/cancel`):
  - Delivered or already-cancelled orders cannot be cancelled.
  - Cancelling **restores stock** to inventory.
  - If the order was paid, the demo refund is marked `REFUNDED`.
- **Profile page tabs:** My Orders, Saved Wishlist (move to cart), and
  Shipping & Profile settings (name, email, phone, avatar, address, password —
  saved via `PUT /api/auth/profile`).

### 👤 Authentication & Roles

- Register / login modal (`AuthModal`) backed by `AuthContext`, with JWT bearer tokens
  persisted in `localStorage` (`nexus_user`); an expired/invalid token (HTTP 401)
  logs the user out automatically on profile update.
- Roles: `customer`, `seller`, `admin`. Public registration can only create
  `customer` or `seller` accounts — it **cannot** self-grant `admin`.
- Admin capabilities are exposed through the API (no dedicated admin dashboard UI):
  list all users, list all orders, and update any order's fulfillment status.

### 🎨 UI / UX

- Light + dark themes via CSS variables and a `data-theme` attribute.
- Glass-panel styling, ambient glow, skeleton loaders, toast notifications
  (success / error / info, auto-dismissing) via `ToastContext`, and Lucide icons throughout.
- Responsive layout with a sticky filter sidebar (collapses on smaller screens).

---

## Technology Stack

Versions below are taken from the `package.json` files in this repo.

### Frontend (`frontend/`)

| Technology | Version | Use |
|------------|---------|-----|
| React | ^19.2.8 | UI library (function components + hooks, StrictMode) |
| React DOM | ^19.2.8 | React rendering |
| Vite | ^8.2.2 | Dev server, HMR, production bundler |
| `@vitejs/plugin-react` | ^6.1.0 | Vite React plugin (Oxc) |
| Lucide React | ^1.42.0 | Icons |
| Oxlint | ^1.79.0 | Linting (`npm run lint`) |
| `@types/react`, `@types/react-dom` | ^19.2.x | Type definitions |

Styling is **custom CSS** (`frontend/src/App.css`, `frontend/src/index.css`) plus inline
styles — no CSS framework. Fonts (Inter, Plus Jakarta Sans, JetBrains Mono) are loaded
from Google Fonts in `frontend/index.html`. State management uses the React **Context API**
(`AuthContext`, `CartContext`, `ToastContext`); navigation is state-driven in `App.jsx`
there is no React Router (see Known Limitations).

### Backend (`backend/`)

| Technology | Version | Use |
|------------|---------|-----|
| Node.js | — (developed on v24.x) | Runtime |
| Express | ^4.19.2 | REST API server |
| Mongoose | ^8.3.1 | MongoDB ODM / schemas |
| MongoDB Memory Server | ^9.2.0 (devDependency) | Embedded local MongoDB engine |
| JSON Web Tokens (`jsonwebtoken`) | ^9.0.2 | JWT auth (30-day tokens) |
| bcryptjs | ^2.4.3 | Password hashing (salt = 10) |
| Helmet | ^8.3.0 | Security headers |
| express-rate-limit | ^8.7.1 | API/auth rate limiting |
| CORS | ^2.8.5 | Cross-origin configuration |
| Morgan | ^1.10.0 | HTTP request logging (development) |
| dotenv | ^16.4.5 | Environment variables |

### Root / Tooling

| Technology | Version | Use |
|------------|---------|-----|
| concurrently | ^8.2.2 | Run backend + frontend together (`npm run dev`) |
| npm | — | Package management (three `package.json` files: root, `backend/`, `frontend/`) |
| Git / GitHub | — | Version control — https://github.com/himanshukumar-xp/B2C-_E-Commerce.git |

**Database:** MongoDB (embedded local engine by default, or any `MONGO_URI`).

**Payments:** Simulated demo gateway built into the app — no external payment provider.

---

## Architecture

```
┌────────────────────────────────────────────────────────────────────────┐
│  Browser — React SPA (Vite, http://localhost:5173)                     │
│  App.jsx state-router: home / shop / product / cart / checkout /       │
│  order-success / profile / add-product                                 │
│  Contexts: AuthContext · CartContext · ToastContext                    │
│  (cart, wishlist, coupons, theme, user persisted in localStorage)      │
└───────────────────────────────┬────────────────────────────────────────┘
                                │  fetch()  http://localhost:5000/api
                                │  Authorization: Bearer <JWT>
┌───────────────────────────────▼────────────────────────────────────────┐
│  Backend — Express API (backend/server.js, http://localhost:5000)      │
│  helmet → cors → json body (100kb) → NoSQL sanitize → rate limits      │
│  Routes: /api/auth · /api/products · /api/orders · GET /api/health     │
│  Middleware: protect (JWT) · admin · validateObjectId                  │
│  Controllers: authController · productController · orderController     │
└───────────────────────────────┬────────────────────────────────────────┘
                                │  Mongoose
┌───────────────────────────────▼────────────────────────────────────────┐
│  MongoDB                                                               │
│  Default: embedded MongoMemoryServer (persistent, backend/data/db/)    │
│  Or: external MONGO_URI (e.g. MongoDB Atlas)                           │
│  Collections: users · products · orders                                │
└────────────────────────────────────────────────────────────────────────┘
```

**Order flow:** Cart (context) → Checkout step 1 creates the order server-side
(prices and stock are re-verified against the database — client-sent prices are
never trusted) → Demo Payment Gateway → `POST /:id/pay` marks it paid, sets status
to `Processing`, and decrements stock → Order Success page → tracked in Profile.

---

## Project Structure

```
E-COMMERCE/
├── package.json                  # Root scripts (dev / seed / test) + concurrently
├── .gitignore
├── README.md                     # ← You are here
│
├── backend/
│   ├── server.js                 # Express app: security, CORS, routes, health, auto-seed
│   ├── seeder.js                 # Demo users (admin + customer), 12 products, 1 demo order
│   ├── .env.example              # PORT, NODE_ENV, JWT_SECRET, MONGO_URI
│   ├── config/
│   │   └── db.js                 # Mongo connection (+ embedded engine lifecycle)
│   ├── models/
│   │   ├── User.js               # name/email/password(hash)/role/avatar/phone/address
│   │   ├── Product.js            # title/price/discount/category/brand/stock/images/specs/reviews
│   │   └── Order.js              # items/shipping/payment/prices/status/refund fields
│   ├── controllers/
│   │   ├── authController.js     # register / login / profile / admin user list
│   │   ├── productController.js  # catalog search+filters, CRUD, reviews
│   │   └── orderController.js    # create / pay / cancel / status / my-orders
│   ├── routes/
│   │   ├── authRoutes.js         # /api/auth/*
│   │   ├── productRoutes.js      # /api/products/*
│   │   └── orderRoutes.js        # /api/orders/*
│   ├── middleware/
│   │   ├── authMiddleware.js     # protect (JWT) + admin guards
│   │   └── security.js           # helmet, rate limits, NoSQL sanitizer, ObjectId checks
│   ├── utils/
│   │   └── generateToken.js      # JWT signing (30-day expiry)
│   ├── data/db/                  # Embedded MongoDB data (git-ignored)
│   └── tests/                    # Node HTTP test suites (see Testing)
│       ├── phase1_health.test.js
│       ├── phase2_api.test.js
│       ├── phase4_5_products_orders.test.js
│       ├── phase6_checkout_payment.test.js
│       ├── cancellation.test.js
│       ├── security.test.js
│       └── run_all_tests.js
│
└── frontend/
    ├── index.html                # Title, fonts, theme-color, favicon
    ├── vite.config.js            # Vite + React plugin
    ├── package.json
    ├── public/                   # favicon.svg, icons.svg
    └── src/
        ├── main.jsx              # React root (StrictMode)
        ├── App.jsx               # Providers + state-based views + theme
        ├── App.css / index.css   # Global styles, themes, components
        ├── context/
        │   ├── AuthContext.jsx   # user/token, login/register/updateProfile/logout
        │   ├── CartContext.jsx   # cart/wishlist/save-later/coupon/SuperCoins + totals
        │   └── ToastContext.jsx  # toast notifications
        ├── components/
        │   ├── Navbar.jsx        # search suggestions, theme, cart/wishlist, promo banner
        │   ├── Footer.jsx
        │   ├── AuthModal.jsx     # login/register modal (+ demo quick-login buttons)
        │   ├── ProductCard.jsx
        │   ├── DemoPaymentGateway.jsx  # Card / UPI / NetBanking / COD demo checkout
        │   └── OrderCancelModal.jsx    # cancellation reason form
        └── pages/
            ├── HomePage.jsx          # hero, countdown deals, categories, tabbed showcase
            ├── ShopPage.jsx          # filter sidebar + product grid
            ├── ProductDetailPage.jsx # gallery, qty, specs/reviews tabs, review form
            ├── CartPage.jsx          # cart lines, coupons, totals, save-for-later
            ├── CheckoutPage.jsx      # step 1 address → step 2 payment
            ├── OrderSuccessPage.jsx  # confirmation + printable invoice
            ├── ProfilePage.jsx       # orders / wishlist / settings tabs
            └── AddProductPage.jsx    # create-a-product listing form
```

---

## Prerequisites

- **Node.js** (developed and tested locally on Node v24.x) and **npm**
- **Git** (to clone)
- No MongoDB installation required for the default setup — the embedded engine
  is provided by `mongodb-memory-server` (its first run may download the MongoDB
  binary, so an internet connection is recommended for the first `npm install`/run).
  Alternatively, provide your own `MONGO_URI`.

---

## Getting Started (Installation & Setup)

```bash
# 1. Clone the repository
git clone https://github.com/himanshukumar-xp/B2C-_E-Commerce.git
cd B2C-_E-Commerce

# 2. Install dependencies (root tooling, backend, frontend)
npm install
npm install --prefix backend
npm install --prefix frontend

# 3. Configure environment variables
#    Windows (PowerShell):  copy backend\.env.example backend\.env
#    macOS/Linux:            cp backend/.env.example backend/.env
#    then edit backend/.env (see Environment Variables below)

# 4. (Optional) Seed demo data — deletes existing users/products/orders first
npm run seed
#    Note: the server also auto-seeds on startup if the catalog is empty.

# 5. Run everything (backend + frontend together)
npm run dev
```

Then open:

- **Storefront:** http://localhost:5173
- **API health check:** http://localhost:5000/api/health

Run pieces individually with `npm run dev:backend` / `npm run dev:frontend` from the root.

---

## Environment Variables

Configured in `backend/.env` (see `backend/.env.example`). The frontend currently calls
`http://localhost:5000/api` directly (hardcoded in the source), so no frontend `.env`
is required for local development.

| Variable | Example | Description |
|----------|---------|-------------|
| `PORT` | `5000` | Backend port (default `5000`) |
| `NODE_ENV` | `development` | `development` enables Morgan logging and non-test DB connect/auto-seed; `production` hides error stacks; `test` disables listening (used by the test suites) |
| `JWT_SECRET` | `your_jwt_secret_key_here` | Secret used to sign/verify JWTs — **always set a strong value outside local dev** |
| `MONGO_URI` | `embedded` | Leave empty or `embedded` for the local embedded MongoDB engine; otherwise a MongoDB connection string (e.g. Atlas) |
| `CLIENT_URL` | `https://your-store.example.com` | Optional extra allowed CORS origin in production (read by `backend/server.js`) |

---

## Demo Accounts

Created by `backend/seeder.js` (`npm run seed`, or automatically on first startup
when the catalog is empty):

| Role | Email | Password |
|------|-------|----------|
| Admin | `admin@nexus.com` | `adminpassword123` |
| Customer (Alex Johnson) | `alex@nexus.com` | `alexpassword123` |

> ⚠️ **Known mismatch:** the "Instant Demo Sign-In" buttons in `AuthModal`
> (`demo@nexus.com` / `password123` and `admin@nexus.com` / `admin123`) do not match
> the seeded credentials above, so those buttons will fail against a freshly seeded
> database. Sign in manually with the seeder credentials from the table.
>
> The seeder also creates **12 sample products** across Electronics, Audio & Sound,
> Wearables, Gaming, Fashion, and Home & Living, plus one historical *Delivered*
> demo order for the customer account.

---

## Demo Payment Gateway

`frontend/src/components/DemoPaymentGateway.jsx` simulates a payment step at checkout —
**no real money moves and no external provider is contacted**:

| Method | Behaviour |
|--------|-----------|
| Card | Visual card preview; "⚡ Autofill Demo Card" fills `4242 4242 4242 4242`, expiry `12/28`, CVV `789`. Only the last 4 digits are sent to the API. |
| UPI / QR | QR-style panel plus a UPI ID field (e.g. `alex@okhdfcbank`). |
| Net Banking | Bank picker (Chase, Bank of America, Wells Fargo, Citibank, HDFC, ICICI). |
| COD | "Pay on delivery" panel — no advance payment. |

On confirm, the UI walks through simulated processing steps (TLS handshake →
authorization → settlement) and calls `POST /api/orders/:id/pay`.

---

## Coupons, Pricing & SuperCoins

Client-side cart calculations (`CartContext.jsx`); the server re-verifies item
prices from the database when an order is created.

| Rule | Detail |
|------|--------|
| Coupon `SAVE20` | 20% off the items subtotal |
| Coupon `NEXUS10` | 10% off the items subtotal |
| Shipping | **Free** when the discounted subtotal is ≥ $50 (or cart empty); otherwise $9.99 |
| Tax | 8% of the discounted items price |
| Catalog discount | (MRP total − discounted items price), shown as total savings with the coupon discount |
| SuperCoins | Starting balance 240 (persisted); the cart shows coins earned on the current order (`Math.floor(totalPrice / 2)`) |

All prices are in **USD**.

---

## API Reference

Base URL (local): `http://localhost:5000/api` — authenticated routes expect
`Authorization: Bearer <JWT>`. Responses use a `{ success, message, ... }` envelope.

### Health

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/health` | Public | `{ status, message, timestamp, environment }` |

### Auth — `/api/auth`

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/api/auth/register` | Public | Register (name, email, password ≥ 6 chars, optional `seller` role; `admin` is never self-granted) → 201 + JWT |
| POST | `/api/auth/login` | Public | Login → user payload + JWT (30-day expiry) |
| GET | `/api/auth/profile` | Private | Current user (password excluded) |
| PUT | `/api/auth/profile` | Private | Update name/email/avatar/phone/address/password |
| GET | `/api/auth/users` | Private · Admin | All users, newest first |

### Products — `/api/products`

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/products` | Public | Catalog with search/filters/sort/pagination (see below) |
| GET | `/api/products/categories` | Public | Distinct categories with product counts + sample image |
| GET | `/api/products/featured` | Public | Featured products (limit 8) |
| GET | `/api/products/:id` | Public | Single product (populates seller name/email/avatar) |
| POST | `/api/products` | Private | Create a product listing |
| PUT | `/api/products/:id` | Private · Owner/Admin | Update a product |
| DELETE | `/api/products/:id` | Private · Owner/Admin | Delete a product |
| POST | `/api/products/:id/reviews` | Private | Add a 1–5★ review (one per user; recomputes rating) |

`GET /api/products` query params: `keyword` (title/brand/description/category),
`category`, `minPrice`, `maxPrice`, `rating` (0–5), `inStock=true`, `featured=true`,
`sort` (`price-asc` · `price-desc` · `rating` · `popular` · default newest),
`page`, `limit` (default 24, max 100). Returns `{ total, page, pages, count, products }`.

### Orders — `/api/orders`

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/api/orders` | Private | Create order — prices/stock re-verified server-side (max 50 line items, qty 1–100) |
| GET | `/api/orders/myorders` | Private | The logged-in user's orders, newest first |
| GET | `/api/orders` | Private · Admin | All orders (populated with user) |
| GET | `/api/orders/:id` | Private · Owner/Admin | Single order |
| POST/PUT | `/api/orders/:id/pay` | Private · Owner/Admin | Demo payment: marks paid/`Processing`, records transaction, decrements stock once |
| POST | `/api/orders/:id/cancel` | Private · Owner/Admin | Cancel with reason/comments; restores stock; paid orders → demo `REFUNDED` |
| PUT | `/api/orders/:id/status` | Private · Admin | Set status: `Pending · Processing · Shipped · Delivered · Cancelled` |

> ⚠️ Order creation is **not** placed until payment succeeds in the UI flow —
> checkout step 1 creates the order, then the demo gateway calls `/:id/pay`.

---

## Database Models

Defined with Mongoose (`backend/models/`), all with `timestamps`.

**User** — `name`, unique validated `email`, bcrypt-hashed `password` (min 6),
`role` (`customer` | `seller` | `admin`, default `customer`), `avatar`, `phone`,
`address { street, city, state, postalCode, country }`.
Helper: `matchPassword(entered)` via bcrypt compare.

**Product** — owner `user` ref, `title`, auto-generated `slug`, `description`,
`price` (≥ 0), `discountPrice`, `category`, `brand` (default `Nexus`), `stock`,
`images[]` (≥ 1 URL), `rating` (0–5), `numReviews`, `isFeatured`,
`specs[{key, value}]`, embedded `reviews[{user, name, rating 1–5, comment}]`.

**Order** — `user` ref, `orderItems[{product, title, qty, image, price}]`,
`shippingAddress { fullName, address, city, postalCode, country, phone }`,
`paymentMethod`, `paymentResult { id, status, update_time, email_address, cardLast4, upiId }`,
`itemsPrice`, `taxPrice`, `shippingPrice`, `discountAmount`, `totalPrice`,
`isPaid`, `paidAt`, `status` enum, cancellation fields
(`cancellationReason`, `cancellationComments`, `cancelledAt`, `refundStatus`
`NONE | INITIATED | REFUNDED`), `deliveredAt`.

---

## Security Features

Hardening implemented in `backend/server.js` + `backend/middleware/`:

- **Helmet** security headers; `X-Powered-By` disabled.
- **CORS allowlist** — `localhost:5173`, `localhost:5000`, `127.0.0.1` variants, plus
  optional `CLIENT_URL`; credentials enabled; other origins rejected in production.
- **Rate limiting** (`express-rate-limit`): 500 requests / 15 min per IP on `/api`;
  stricter 20 / 15 min on `/api/auth/login` and `/api/auth/register`.
- **NoSQL injection sanitizer** — recursively strips body/query/param keys starting
  with `$` or containing `.`.
- **ReDoS protection** — user search/category terms are regex-escaped before use.
- **100 KB JSON/urlencoded body limit**.
- **ObjectId validation** middleware on `:id` route params (+ controller-level checks).
- **Passwords** hashed with bcryptjs (cost 10); **JWT** bearer auth (30-day expiry),
  with malformed/expired/missing-token handling and revoked-user checks.
- **Privilege-escalation guard** — public registration cannot create `admin` accounts.
- **Ownership checks** — product update/delete and order view/pay/cancel are
  owner-or-admin only (HTTP 403 otherwise).
- **Server-side price & stock verification** on order creation (prevents price tampering),
  duplicate-payment and duplicate-review prevention, and strict length/range caps on inputs.
- Error stacks are hidden when `NODE_ENV=production`.

---

## Testing

Custom Node HTTP test suites (no test framework) under `backend/tests/`. They boot the
app against a test-mode database connection and exercise the real API over HTTP:

| Suite | Covers |
|-------|--------|
| `phase1_health.test.js` | Health endpoint & database connection |
| `phase2_api.test.js` | Core API behaviour |
| `phase4_5_products_orders.test.js` | Products & orders |
| `phase6_checkout_payment.test.js` | Checkout & demo payment flow |
| `cancellation.test.js` | Order cancellation & stock restoration |
| `security.test.js` | Security middleware / attack-surface checks |

```bash
npm test            # runs all suites sequentially (run_all_tests.js)
npm run test:phase1
npm run test:phase2
npm run test:phase45
npm run test:phase6
```

The runner stops at the first failing suite and exits non-zero.

---

## Available Scripts

### Root (`package.json`)

| Command | Description |
|---------|-------------|
| `npm run dev` | Run backend + frontend concurrently |
| `npm run dev:backend` | `node backend/server.js` |
| `npm run dev:frontend` | Vite dev server in `frontend/` |
| `npm run seed` | ⚠️ Wipe & reseed demo users/products/order (`backend/seeder.js`) |
| `npm test` | Run all backend test suites |
| `npm run test:phase1` / `test:phase2` / `test:phase45` / `test:phase6` | Individual suites |

### Backend (`backend/package.json`)

| Command | Description |
|---------|-------------|
| `npm start` | `node server.js` |
| `npm run dev` | `node server.js` |

### Frontend (`frontend/package.json`)

| Command | Description |
|---------|-------------|
| `npm run dev` | Vite dev server (http://localhost:5173) |
| `npm run build` | Production build to `frontend/dist/` |
| `npm run preview` | Preview the production build |
| `npm run lint` | Oxlint |

---

## Deployment Notes

1. **Backend:** set production env vars (`NODE_ENV=production`, a strong `JWT_SECRET`,
   external `MONGO_URI`, `CLIENT_URL` for your frontend origin, `PORT` as required by
   your host), install backend dependencies, and start with `npm start` in `backend/`
   (or `node backend/server.js` from the root after installing all three folders).
2. **Frontend:** `npm run build` in `frontend/` produces `frontend/dist/`.
3. **Before any public deployment, update the hardcoded API base URL.**
   The frontend source calls `http://localhost:5000/api` directly in many files
   (e.g. `AuthContext.jsx` and the page components) — point these at your deployed
   API (ideally via an environment variable) or checkout/search will fail in production.
   See Known Limitations.
4. The embedded MongoDB (`MONGO_URI=embedded`) is intended for local development;
   use a managed/hosted MongoDB in production.

---

## Known Limitations & Notes

- **Demo payments only** — the "gateway" is simulated in-app; there is no integration
  with Stripe/Razorpay/etc., and no real charge or refund ever occurs.
- **Hardcoded API URL** — the frontend uses `http://localhost:5000/api` throughout
  instead of an environment variable (must be changed for deployed environments).
- **State-based navigation** — views are switched by React state in `App.jsx`
  (`currentView`); there is no React Router, so views don't have their own URLs.
- **Images by URL only** — product images are external image URLs (Unsplash presets in
  the seeder / Add Product page); there is no file-upload endpoint.
- **Client-side pricing rules** — coupons, the $50 free-shipping threshold, 8% tax, and
  SuperCoins are computed in `CartContext`; the server only re-verifies unit prices/stock
  from the database when creating an order.
- **Client-side shop filters** — the discount-% and "Nexus Assured" filters in
  `ShopPage` are applied in the browser on top of server-filtered results.
- **No dedicated admin UI** — admin endpoints exist (users list, all orders, order
  status), surfaced in the frontend only via the `isAdmin` flag in `AuthContext`;
  order status updates are API-driven.
- **Demo quick-login mismatch** — see the note under [Demo Accounts](#demo-accounts).
- **No license file** is included in the repository.

---

## Troubleshooting

| Symptom | Fix |
|---------|-----|
| Frontend loads but no products / network errors | Make sure the backend is running on port 5000 (`npm run dev:backend`) and that you installed `backend/` dependencies. Check http://localhost:5000/api/health. |
| `EADDRINUSE` port errors | Free port 5000 (backend) or 5173 (frontend), or change `PORT` in `backend/.env`. |
| First-run MongoDB download delays | The embedded engine downloads its MongoDB binary on first use — let the first `npm run dev` / `npm run seed` finish with an internet connection. If the persistent path fails, the app falls back to an in-memory database (data resets on restart). |
| Catalog is empty / demo users missing | The server auto-seeds only when the `products` collection is empty. Run `npm run seed` to force a reseed (⚠️ this deletes all existing users, products, and orders). |
| Login fails with the demo buttons | Use the seeder credentials in [Demo Accounts](#demo-accounts) instead of the AuthModal quick-login buttons. |
| CORS errors in production | Add your frontend origin via `CLIENT_URL`, and serve the frontend from an origin the backend allows (see `allowedOrigins` in `backend/server.js`). |
| Changes to `backend/.env` not applied | Restart the backend — env is read at startup via `dotenv`. |

---

*Built with the MERN stack — MongoDB · Express · React · Node.js. Nexus Luxe storefront, demo data via Unsplash images.*
