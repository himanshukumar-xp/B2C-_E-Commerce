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

You need Node.js and npm. MongoDB is not required because of the embedded database
(first run may download the MongoDB binary, so keep internet on for the first run).

```bash
git clone https://github.com/himanshukumar-xp/B2C-_E-Commerce.git
cd B2C-_E-Commerce

npm install
npm install --prefix backend
npm install --prefix frontend

# create backend/.env from the example file, then edit it if needed
# Windows:  copy backend\.env.example backend\.env
# macOS/Linux: cp backend/.env.example backend/.env

npm run seed   # optional - fills demo data (also happens automatically if the catalog is empty)
npm run dev    # runs backend and frontend together
```

Open http://localhost:5173 for the store and http://localhost:5000/api/health to check the API.

> Note: `npm run seed` deletes existing users, products and orders first.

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

One thing to know: the frontend currently calls `http://localhost:5000/api` directly
in the source files. If you deploy it somewhere else, you will need to change those
URLs to your real API address.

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

- Page loads but no products: start the backend too (`npm run dev` from the root does both),
  and check http://localhost:5000/api/health.
- Port already in use: close the other process or change `PORT` in `backend/.env` (backend)
  / use a different Vite port (frontend).
- Empty catalog after a restart with the in-memory fallback database: run `npm run seed`.
