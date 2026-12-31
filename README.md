# Nexus Store — B2C E-Commerce

A full-stack e-commerce website built with the MERN stack (MongoDB, Express, React, Node.js).
It has a normal storefront where people can browse products, search and filter them,
add items to a cart, check out, pay through a demo payment page, track orders and cancel
an order if they change their mind. Sellers can also add new products from the site.

Live code: https://github.com/himanshukumar-xp/B2C-_E-Commerce.git

## Features

- Home page with a banner carousel, deals of the day (with countdown), categories and
  featured products with tabs (popular, deals, new, top rated)
- Shop page with filters for category, price, rating, discount and in-stock, plus sorting
- Live search in the navbar (press Ctrl+K or / to focus it)
- Product page with photo gallery, specs, reviews, quantity picker, Add to Cart and Buy Now
- Cart with save-for-later, wishlist and coupons (`SAVE20` for 20% off, `NEXUS10` for 10% off)
- Free shipping on orders over $50, 8% tax, and SuperCoins shown on the cart page
- Two-step checkout: delivery address first, then payment
- Demo payment page with card, UPI, net banking and cash-on-delivery options (no real money moves)
- Order history in the profile page, with order cancellation (stock is added back when an order is cancelled)
- Login/register with three roles: customer, seller and admin
- Add Product page for sellers to list items with photos (by URL), specs and a featured flag
- Light/dark theme toggle, saved in the browser

## Tech stack

Frontend (`frontend/`):
- React 19, Vite 8
- Plain CSS (no Tailwind/Bootstrap), Inter font
- Lucide icons, Oxlint for linting
- State is handled with React Context (auth, cart, toasts). There is no Redux and no
  React Router — pages are switched using state in `App.jsx`.

Backend (`backend/`):
- Node.js, Express 4
- Mongoose 8 with MongoDB. By default it starts a local embedded MongoDB
  (`mongodb-memory-server`), so you don't need to install MongoDB separately.
  You can also set `MONGO_URI` to your own MongoDB (for example Atlas).
- JWT (`jsonwebtoken`) for login, `bcryptjs` for password hashing
- `helmet` and `express-rate-limit` for basic security, `cors`, `morgan`, `dotenv`

Root folder just has scripts to run both sides together using `concurrently`.

## Project structure

```
backend/
  server.js          Express app, routes, health check
  seeder.js          demo users, 12 products and 1 demo order
  config/db.js       database connection
  models/            User, Product, Order
  controllers/       auth, product and order logic
  routes/            /api/auth, /api/products, /api/orders
  middleware/        login check (JWT) and security helpers
  tests/             backend test scripts

frontend/
  src/
    App.jsx          setup + page switching + theme
    context/         AuthContext, CartContext, ToastContext
    components/      Navbar, Footer, AuthModal, ProductCard,
                     DemoPaymentGateway, OrderCancelModal
    pages/           Home, Shop, ProductDetail, Cart, Checkout,
                     OrderSuccess, Profile, AddProduct
```

## Running it locally

Follow these steps in order. It works on Windows, macOS and Linux.

### 1. Install the tools you need

- Git — https://git-scm.com/downloads
- Node.js 20.19 or newer, or 22.12 or newer (22 LTS is a safe choice; this was
  developed on Node 24). Vite 8 needs this, older Node versions will fail.
- npm comes with Node.js, you don't need to install it separately.

Check them from a terminal:

```bash
git --version
node --version
npm --version
```

MongoDB is **not** required. The backend starts its own local database using
`mongodb-memory-server`. The first run downloads the MongoDB binary, so keep an
internet connection while you do the first setup. After that it is cached.

### 2. Get the code

```bash
git clone https://github.com/himanshukumar-xp/B2C-_E-Commerce.git
cd B2C-_E-Commerce
```

No Git? Open the repo on GitHub, click **Code → Download ZIP**, unzip it, and open
the unzipped folder in your terminal.

### 3. Install dependencies (3 folders — don't skip any)

This project has three `package.json` files, so dependencies must be installed in
the root folder, in `backend/` and in `frontend/`. Missing one of them is the most
common reason the server fails to start with "Cannot find module" errors.

From the project root folder:

```bash
npm install
npm install --prefix backend
npm install --prefix frontend
```

### 4. Create the backend settings file

The backend reads its settings from `backend/.env`. Create it from the example file:

```bash
# Windows (PowerShell or Command Prompt)
copy backend\.env.example backend\.env

# macOS / Linux
cp backend/.env.example backend/.env
```

The example values work as-is for local running:

```ini
PORT=5000
NODE_ENV=development
JWT_SECRET=your_jwt_secret_key_here
MONGO_URI=embedded
```

- Keep `MONGO_URI=embedded` for local running (uses the built-in database).
  Only change it if you want to use your own MongoDB, for example an Atlas connection string.
- Keep `PORT=5000` for local running. The frontend calls relative `/api` URLs and
  Vite forwards them to this port (see `proxy` in `frontend/vite.config.js`), so if
  you change `PORT`, update that proxy target to match.
- You can change `JWT_SECRET` to any random text. If you edit `.env` later, restart
  the backend so the new values are picked up.

No frontend `.env` file is needed for local running.

### 5. (Optional) Add demo data

```bash
npm run seed
```

This creates the demo admin/customer accounts, 12 products and one demo order.

You can skip this step: when the backend starts and finds no products, it adds the
same demo data automatically.

> Warning: `npm run seed` deletes all existing users, products and orders first
> and then adds the demo data back.

### 6. Start the app

Option A — everything together (one terminal, from the project root):

```bash
npm run dev
```

This runs the backend and the frontend at the same time.

Option B — backend and frontend in separate terminals:

```bash
# terminal 1 (from the project root)
npm run dev:backend

# terminal 2 (from the project root)
npm run dev:frontend
```

Keep the terminal(s) open while you use the site, and press `Ctrl+C` to stop.
The first backend start can take a minute because it starts the local database
and, if the catalog is empty, seeds the demo data.

### 7. Open the site and check it works

| Page | Address |
| --- | --- |
| Store | http://localhost:5173 |
| API health check | http://localhost:5000/api/health |

The health check should return JSON like `"status": "success"` with the message
"Nexus E-Commerce API is running smoothly".

Then sign in with a demo account (see below), or register a new account from the
login modal. The demo payment card is on the checkout page — use its
"Autofill demo card" button, nothing is really charged.

Local data is stored by the embedded database in `backend/data/db/`, so your
registered users and orders normally survive restarts. That folder is in
`.gitignore` and is not committed to Git.

### Running a production build locally (optional)

```bash
npm run build --prefix frontend   # creates frontend/dist
npm run preview --prefix frontend # serves the build, address shown in terminal (default http://localhost:4173)
```

The frontend calls relative `/api` URLs. For local `dev`/`preview`, Vite forwards
them to the backend on port 5000 (see `proxy` in `frontend/vite.config.js`), so the
backend must be running locally too.

### Common first-run problems

- `Cannot find module 'express'` / `'concurrently'` / `'vite'` — dependencies were
  only installed in one folder. Re-run step 3.
- `EADDRINUSE: address already in use ... 5000` or `5173` — another process (or an
  old terminal running this app) is using the port. Close that terminal/process
  and start again.
- Store page opens but shows no products — the backend isn't running, or this is
  its very first start and it is still seeding. Check http://localhost:5000/api/health
  in the browser, then refresh the store. If the catalog is still empty, run `npm run seed`.
- Nothing loads and the API health check fails — make sure you created `backend/.env`
  (step 4) and that the backend terminal shows no error.
- Changed `.env` but nothing changed — restart the backend terminal (`Ctrl+C`, then run again).

## Demo accounts

These are created by the seeder (and the login modal has buttons for them):

| Role | Email | Password |
| --- | --- | --- |
| Admin | admin@nexus.com | adminpassword123 |
| Customer | alex@nexus.com | alexpassword123 |

For the demo payment, use the "Autofill demo card" button on the payment page
(card 4242 4242 4242 4242). Nothing is actually charged.

## Environment variables

Set these in `backend/.env` (see `backend/.env.example`):

| Variable | Default | Meaning |
| --- | --- | --- |
| `PORT` | 5000 | backend port |
| `NODE_ENV` | development | use `production` on the server |
| `JWT_SECRET` | - | secret used to sign login tokens, change this outside local development |
| `MONGO_URI` | embedded | leave as `embedded` for the local database, or give a MongoDB connection string |
| `CLIENT_URL` | - | optional extra frontend address allowed by CORS |

The frontend gets its API address from `VITE_API_URL` (see `frontend/src/config.js`).
Locally it is unset, so the frontend uses relative `/api` URLs and Vite proxies them
to `http://localhost:5000`. If you change the backend `PORT` locally, update the
proxy target in `frontend/vite.config.js` to match.

## Deploying: frontend on Vercel, backend on Render

**Backend on Render**

1. Create a new Web Service from this repo and set **Root Directory** to `backend`.
2. Build command: `npm install` — Start command: `node server.js`
3. Environment variables (only `MONGO_URI` really matters, and only for keeping data):
   - `MONGO_URI` — optional for a demo deployment. If it is not set, the backend uses
     its embedded local database and re-seeds the demo data on a fresh start; that
     data is lost on redeploy/restart. For data that stays, use a real MongoDB
     connection string (for example a free Atlas cluster; allow access from
     anywhere `0.0.0.0/0` if you just want it to work).
   - `JWT_SECRET` — a long random secret.
   - `NODE_ENV` — `production`
   - `CLIENT_URL` — your frontend's Vercel address (the backend also accepts
     `*.vercel.app` origins automatically).
4. Deploy, then check `https://<your-service>.onrender.com/api/health`. Opening the
   service root URL shows a small "API is running" message. On the first request
   against an empty database, the demo data is seeded automatically.
   Note: the free Render plan sleeps after inactivity, so the first request after
   a while can take up to a minute.

**Frontend on Vercel**

1. Import this repo in Vercel and leave **Root Directory** as the repo root.
   The root `vercel.json` installs/builds `frontend/` and serves `frontend/dist`.
2. Deploy. No environment variable is required: when the site is not on localhost,
   the frontend defaults to `https://b2c-e-commerce.onrender.com/api`
   (see `frontend/src/config.js`). To point it at a different backend, set
   `VITE_API_URL` to that backend's `/api` address and redeploy.
3. Open the Vercel deployment URL. The store now calls the Render backend directly.

Backend-only on Vercel is still possible instead of Render: set Root Directory to
`backend` (`backend/vercel.json` deploys `server.js` as a function) and give the
frontend that deployment's `/api` address as `VITE_API_URL`.

## API summary

- `GET /api/health` — API status
- `POST /api/auth/register`, `POST /api/auth/login` — signup (customers/sellers only) and login
- `GET /api/auth/profile`, `PUT /api/auth/profile` — view/update your profile (login required)
- `GET /api/auth/users` — all users (admin only)
- `GET /api/products` — product list with search, filters, sorting and paging
  (`keyword`, `category`, `minPrice`, `maxPrice`, `rating`, `inStock`, `sort`, `page`, `limit`)
- `GET /api/products/categories`, `GET /api/products/featured`, `GET /api/products/:id`
- `POST /api/products` (login), `PUT`/`DELETE /api/products/:id` (seller who owns it, or admin)
- `POST /api/products/:id/reviews` — add a review (login required, one per user per product)
- `POST /api/orders` — place an order. Prices and stock are checked again on the server,
  so changing prices on the client does not work.
- `GET /api/orders/myorders` — your orders
- `POST /api/orders/:id/pay` — demo payment confirmation, order becomes "Processing" and stock drops
- `POST /api/orders/:id/cancel` — cancel with a reason, stock is restored
- `PUT /api/orders/:id/status` — change order status (admin only)

Order statuses: Pending, Processing, Shipped, Delivered, Cancelled.

## Security basics

- Passwords are hashed with bcrypt, login uses JWT tokens (valid for 30 days)
- Public signup cannot create an admin account
- Helmet headers, CORS allowed origins, and request rate limits (stricter on login/register)
- Input is cleaned to block NoSQL injection style keys, and request body is limited to 100kb
- Users can only view/pay/cancel their own orders, and only product owners (or admin) can edit a product

## Tests

Backend tests are plain Node scripts in `backend/tests/`:

```bash
npm test            # all suites
npm run test:phase1
npm run test:phase2
npm run test:phase45
npm run test:phase6
```

Other scripts: `npm run dev:backend`, `npm run dev:frontend`, `npm run seed`.
Frontend scripts (in `frontend/`): `npm run dev`, `npm run build`, `npm run preview`, `npm run lint`.

## Notes / limitations

- Payments are only simulated on the demo page — there is no real payment gateway connected.
- Product photos are image URLs, there is no photo upload.
- Coupons, shipping and tax rules are calculated on the frontend; the server re-checks
  product prices and stock when the order is placed.
- Admin features (all users, all orders, order status) are API-only right now, there is
  no separate admin page in the frontend.
- Prices are in USD.

## Troubleshooting

See "Common first-run problems" in the setup section above. In short:

- Page loads but no products: start the backend too (`npm run dev` from the root does both),
  and check http://localhost:5000/api/health.
- `Cannot find module ...`: dependencies were not installed in every folder — re-run step 3 of the setup.
- Port already in use: close the other process using 5000/5173 and start again. If you change
  `PORT` in `backend/.env`, the frontend (which calls port 5000) will also need its URLs updated.
- Empty catalog after a restart with the in-memory fallback database: run `npm run seed`.
- Edited `backend/.env`: restart the backend so the new values are used.
- Deployed site shows no products / search finds nothing, and the backend URL returns
  `503` with "This service has been suspended by its owner": the Render service is
  suspended in the Render dashboard. No code change can fix that — open the service
  in Render and click **Resume Service**, then redeploy. (A `503` while a free
  service is waking up is normal for the first minute; the keep-awake workflow in
  `.github/workflows/keep-render-awake.yml` pings `/api/health` every 10 minutes.)
