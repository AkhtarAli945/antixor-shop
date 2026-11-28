# Antixor Shop: MERN + Agentic AI fashion store

Full-stack e-commerce site based on the Antixor design. Everything runs on **free** services.

| Part | Tech |
|---|---|
| Frontend | React 18, Vite, Tailwind CSS, React Router (fully responsive: phone, tablet, laptop, large screens) |
| Backend | Node.js, Express, JWT auth, bcrypt |
| Database | MongoDB (free MongoDB Atlas M0 or local MongoDB) |
| Agentic AI | Groq LLM (free tier, `llama-3.3-70b-versatile`) with tool calling, 3 specialist agents |

## Pages
Home, Shop (search, category, price filter, sort, pagination), Product detail (sizes, reviews, related), Wishlist, Cart, Checkout, My orders, **Sign up, Sign in, Sign out**, Contact, About / Shipping / Returns / FAQs / Privacy / Terms, 404.

Sign up creates the account and sends the person to the **Sign in** page. Cart, checkout and orders need sign in; after sign in the person returns to the page they wanted.

## 1. Get the free keys (5 minutes)
1. **MongoDB Atlas** (free): create an M0 cluster, add a database user, allow your IP (or 0.0.0.0/0 for testing), copy the connection string.
2. **Groq** (free): create an API key at https://console.groq.com/keys

## 2. Setup
```bash
# from the antixor-shop folder
npm install                 # installs "concurrently" for the dev command
npm run install:all         # installs server and client packages

cp server/.env.example server/.env     # Windows: copy server\.env.example server\.env
# open server/.env and fill MONGODB_URI, JWT_SECRET, GROQ_API_KEY

npm run seed                # creates 24 products with pictures, reviews, demo orders, demo user and admin
npm run dev                 # API on :5000, website on :5173
```
Open http://localhost:5173

Customer login: `demo@antixor.com` / `Demo@1234` (or create your own account).
Admin login: `admin@antixor.com` / `Admin@1234`, then you land on `/admin`.

Without `concurrently`, run two terminals: `npm run dev --prefix server` and `npm run dev --prefix client`.

## Admin panel (/admin)
- Dashboard: total sales, orders, customers, 7-day sales chart, orders by status, low stock
- Products: add, edit, delete, prices, stock, sizes, badges, photo upload (Cloudinary or local) or image URL
- Orders: see every order with address, change status (processing, shipped, delivered, cancelled)
- Make any account admin: `npm run make-admin -- you@email.com` inside `server`
- Photo uploads: add `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` to `server/.env` (free account at cloudinary.com). Without them uploads are saved in `server/uploads`.

## The AI agent (server/src/agent)
`POST /api/agent/chat` receives the chat history. A keyword **router** picks one specialist agent, which then runs a tool-calling loop against Groq (max 5 steps):

| Agent | Tools | Example |
|---|---|---|
| Shopping | search_products, get_product, summarize_reviews, add_to_cart | "Show hoodies under $60" |
| Stylist | search_products, get_product, recommend_outfit, add_to_cart | "Outfit for a summer party" |
| Support | get_order_status | "Where is my order?" |

Tools read and write MongoDB directly, so the assistant can add items to the signed-in customer's cart. Product cards found by tools are returned to the chat UI. Search uses MongoDB keyword matching (free, no embedding model). To upgrade to semantic search later, add embeddings and Atlas Vector Search inside `search_products`.

Want LangGraph? Replace the loop in `agent/agent.js` with a LangGraph `StateGraph` (router node, three agent nodes). The tools in `agent/tools.js` stay the same.

## Add real product photos
Seed products use illustrated demo pictures from `client/public/products`. Replace them with real photos from the Admin panel (Products > Edit > Upload photo). For the home page hero photo set `VITE_HERO_IMAGE` in `client/.env`.

## Deploy for free
- **Backend:** Render (Web Service). Root `server`, build `npm install`, start `npm start`. Set the env vars from `.env.example`, and `CLIENT_URL` to your frontend URL.
- **Frontend:** Vercel or Netlify. Root `client`, build `npm run build`, output `dist`. Set `VITE_API_URL=https://YOUR-API.onrender.com/api`.

## Folder structure
```
antixor-shop/
  server/src/  index.js, seed.js, config/, models/, middleware/, routes/, agent/ (agent.js, tools.js)
  client/src/  App.jsx, pages/, components/, context/ (auth, cart, wishlist), lib/api.js
```

## Notes
- Card payment is a demo option. Add Stripe (free test mode) in `routes/orders.js` for real payments.
- Currency symbol: `VITE_CURRENCY` in `client/.env`.
- Never commit `.env` files or paste real keys in chats.
