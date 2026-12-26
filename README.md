# 🍔 FoodVerse – Food Delivery App (MERN)

Customer app + Admin panel + REST API, with live order updates (Socket.io), Razorpay payments and an AI assistant (Somu).

```
FoodVerse/
├── backend/    Node + Express + MongoDB API        (port 8000)
├── frontend/   Customer app  (React + Tailwind)    (port 5173)
└── admin/      Admin panel   (React)               (port 5174)
```

## User flow (customer)
Login / Sign-up → Home (categories, search, veg filter, sort) → Add to cart (sticky cart bar)
→ Cart (bill details) → Checkout (address + payment) → Order success → Live tracking → My Orders

## Admin flow
Admin login → Dashboard (revenue, orders, top dishes) → Orders (accept → preparing → out for delivery → delivered, live "new order" alerts)
→ Menu items (stock on/off, delete) → Add dish → Delivery partners (approve)

## Local setup
```bash
# 1. API
cd backend
cp .env.example .env        # fill MONGODB_URI and JWT_SECRET (others optional)
npm install
npm run seed                # demo dishes
npm run create-admin        # creates admin from ADMIN_EMAIL / ADMIN_PASSWORD in .env
npm run dev

# 2. Customer app
cd ../frontend
cp .env.example .env
npm install && npm run dev

# 3. Admin panel
cd ../admin
cp .env.example .env
npm install && npm run dev -- --port 5174
```

## Environment variables (backend)
| Key | Needed for |
|---|---|
| `MONGODB_URI`, `JWT_SECRET` | **required** |
| `FRONTEND_URL` | comma separated URLs of customer app + admin (CORS). Production: your Vercel URLs |
| `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` | online payments (without them only COD works) |
| `GROQ_API_KEY` | Somu AI answers (without it Somu still answers basic order/menu questions) |
| `EMAIL_USER`, `EMAIL_PASS` | order confirmation email (optional) |

## Deploy
See [Render setup and troubleshooting](RENDER.md) for existing services and new Blueprints. Use Node.js 24.x.
- Backend → Render (Root Directory `backend`, Build `npm ci`, Start `npm start`), add the env vars above.
- Frontend & admin → Vercel (Root Directory `frontend` / `admin`), set `VITE_BACKEND_URL` to the Render URL.
- Uploaded dish images on Render's free disk are deleted on every redeploy. For production move images to Cloudinary/S3.
