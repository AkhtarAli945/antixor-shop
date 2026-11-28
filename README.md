# Antixor Shop

**A full-stack fashion e-commerce store with an AI shopping assistant and an owner admin panel.**

Built with the MERN stack and an agentic AI layer powered by Groq.

## Overview

Antixor is a complete online clothing store. Customers can browse products, save favourites, check out and track orders. An AI stylist inside the site helps them find products, build outfits and check order status. The store owner manages products, photos, prices and orders from a private admin panel.

The UI is fully responsive and works on phones, tablets, laptops and large screens.

## Features

**Storefront**
- Home page with hero, categories, featured products, best sellers, reviews and promo banners
- Shop with search, category filter, price range, sorting and pagination
- Product page with size selection, reviews and related products
- Wishlist, cart, checkout (cash on delivery, card is a demo option) and order history
- Sign up, sign in and sign out with JWT authentication. After sign up the user is sent to the sign-in page

**AI assistant (agentic)**
- Floating chat widget available on every store page
- Three specialist agents chosen by a router: **Shopping**, **Stylist** and **Support**
- Tool calling against the real database: search products, recommend outfits, summarise reviews, add to cart and look up order status
- Product cards inside the chat link straight to product pages

**Admin panel (`/admin`)**
- Dashboard: total sales, orders, customers, 7-day sales chart, orders by status and low-stock alerts
- Products: add, edit and delete with price, stock, sizes, badges and photo upload (Cloudinary)
- Orders: view every order with the delivery address and update its status

## Tech stack

| Layer | Technologies |
|---|---|
| Frontend | React 18, Vite, Tailwind CSS, React Router, Axios, Lucide icons |
| Backend | Node.js, Express, Mongoose, JWT, bcrypt, Helmet, CORS, express-rate-limit |
| Database | MongoDB Atlas |
| AI | Groq API (`groq-sdk`), OpenAI-compatible tool calling |
| Media | Cloudinary (product photo uploads) |
| Hosting | Vercel (frontend), Render (backend) |

## Architecture

```mermaid
flowchart LR
  U[Browser] --> F[React app<br/>Vercel]
  F -->|REST /api| B[Express API<br/>Render]
  B --> D[(MongoDB Atlas)]
  B --> G[Groq LLM]
  B --> C[Cloudinary]
```

### How the AI agent works

```mermaid
flowchart TD
  M[Customer message] --> R{Router}
  R -->|products, prices| S[Shopping agent]
  R -->|outfits, style| T[Stylist agent]
  R -->|orders, shipping, returns| P[Support agent]
  S & T & P --> L[Groq LLM with tool calling]
  L -->|tool call| X[Tools: search_products, get_product,<br/>recommend_outfit, summarize_reviews,<br/>add_to_cart, get_order_status]
  X -->|MongoDB| L
  L --> A[Reply and product cards]
```

A lightweight keyword router picks the agent, so no extra model call is needed. The agent loop runs up to 5 tool-calling steps. Cart and order tools only work for signed-in customers.

## Getting started

### Prerequisites
- Node.js 18 or newer
- A free [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) cluster
- A free [Groq](https://console.groq.com/keys) API key
- (Optional) A free [Cloudinary](https://cloudinary.com) account for admin photo uploads

### Installation

```bash
git clone https://github.com/AkhtarAli945/antixor-shop.git
cd antixor-shop

npm install            # root helper (concurrently)
npm run install:all    # installs server and client dependencies
```

### Environment variables

Create `server/.env` from the example file:

```bash
cp server/.env.example server/.env     # Windows: copy server\.env.example server\.env
```

| Variable | Description |
|---|---|
| `MONGODB_URI` | MongoDB Atlas connection string |
| `JWT_SECRET` | Long random string used to sign tokens |
| `CLIENT_URL` | Allowed frontend origin(s), comma separated. Example: `http://localhost:5173` |
| `GROQ_API_KEY` | Groq API key |
| `GROQ_MODEL` | Groq model name. Default: `llama-3.3-70b-versatile` |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Admin account created by the seed script |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Photo uploads. If empty, uploads are stored in `server/uploads` (development only) |

Generate a secure `JWT_SECRET`:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

For the frontend, `client/.env` is optional:

| Variable | Description |
|---|---|
| `VITE_API_URL` | API base URL in production, e.g. `https://your-api.onrender.com/api`. Leave empty in development |
| `VITE_CURRENCY` | Currency symbol. Default: `$` |
| `VITE_HERO_IMAGE` | Optional custom hero photo URL |

### Run locally

```bash
npm run seed    # creates 24 products, reviews, demo orders, a demo customer and the admin account
npm run dev     # API on http://localhost:5000, site on http://localhost:5173
```

Demo customer (created by the seed): `demo@antixor.com` / `Demo@1234`.
The admin account uses `ADMIN_EMAIL` and `ADMIN_PASSWORD` from your `.env`. Sign in at `/login` and you are taken to `/admin`.

> Running `npm run seed` replaces all products. Do not run it against a live database.

To make an existing account an admin:

```bash
cd server
npm run make-admin -- you@example.com
```

## Project structure

```
antixor-shop/
├── client/                     React + Vite frontend
│   ├── public/                 hero image, demo product images
│   └── src/
│       ├── components/         Navbar, ProductCard, ChatWidget, route guards
│       ├── context/            Auth, Cart and Wishlist providers
│       ├── lib/api.js          Axios instance and helpers
│       └── pages/              Home, Shop, ProductDetail, Cart, Checkout, Orders, Auth, admin/
└── server/                     Express API
    └── src/
        ├── agent/              agent.js (router + loop), tools.js (tool definitions)
        ├── middleware/         auth (protect, adminOnly), error handling
        ├── models/             User, Product, Cart, Order, Review, Subscriber, Message
        ├── routes/             auth, products, cart, orders, reviews, agent, admin, misc
        ├── seed.js             demo data
        └── index.js            app entry
```

## API overview

| Area | Endpoints |
|---|---|
| Health | `GET /api/health` |
| Auth | `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me` |
| Products | `GET /api/products`, `GET /api/products/:id`, `GET /api/products/:id/related` |
| Cart | `GET /api/cart`, `POST /api/cart`, `PUT /api/cart/:itemId`, `DELETE /api/cart/:itemId` |
| Orders | `POST /api/orders`, `GET /api/orders`, `GET /api/orders/:id` |
| Reviews | `GET /api/reviews/featured`, `GET /api/reviews/product/:id`, `POST /api/reviews` |
| AI | `POST /api/agent/chat` |
| Admin | `GET /api/admin/stats`, products CRUD, `POST /api/admin/upload`, `GET /api/admin/orders`, `PUT /api/admin/orders/:id/status` |

Cart, orders, reviews (write) and all `/api/admin` routes require a Bearer token. Admin routes also require the `admin` role.

## Deployment

**Backend on Render**
1. New Web Service, connect this repository
2. Root Directory `server`, Build `npm install`, Start `npm start`
3. Add the environment variables from the table above. Set `CLIENT_URL` to your Vercel URL
4. In MongoDB Atlas, allow network access from `0.0.0.0/0`

**Frontend on Vercel**
1. Import the repository, set Root Directory to `client`
2. Add `VITE_API_URL` pointing to your Render URL plus `/api`
3. Deploy. `client/vercel.json` already contains the SPA rewrite rule

Notes for the free tiers: Render free services sleep after 15 minutes without traffic, so the first request can take around a minute. Render's filesystem is temporary, which is why Cloudinary is used for product photos.

## Security

- Passwords hashed with bcrypt, sessions use signed JWTs that expire after 7 days
- Helmet headers, an explicit CORS allow-list and rate limiting on the AI endpoint
- Admin routes are protected on the server, not only hidden in the UI
- Secrets live in `.env` files, which are git-ignored. Never commit them

## Roadmap

-  Real payments with Stripe
-  Semantic product search with embeddings and Atlas Vector Search
-  LangGraph version of the agent graph
-  Order confirmation emails
-  Admin sales reports and CSV export

## Author

**Akhtar Ali**, Full Stack MERN and Agentic AI developer, Karachi, Pakistan
