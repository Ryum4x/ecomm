# E-Commerce Dashboard (Django + React + Docker)

Amazon-style shop **without product images**: dashboard tables, cart, JWT auth, purchase history, and an admin panel to track orders and delivery status.

## Stack

| Layer | Tech | Why |
|-------|------|-----|
| API | Django 5 + DRF + SimpleJWT | Mature auth, ORM, admin; JWT fits a React SPA |
| DB | PostgreSQL 16 | Realistic production DB (stock, transactions) |
| UI | React 18 + TypeScript + Vite | Fast dev, typed components |
| Containers | Docker Compose | Same environment for everyone |
| Deploy | AWS Free Tier | [Beginner guide](deploy/AWS_BEGINNER_GUIDE.md) · [Advanced](deploy/AWS_DEPLOY.md) |

## Quick start (Docker)

```bash
cp .env.example .env
docker compose up --build
```

- **Shop:** http://localhost:5173  
- **API:** http://localhost:8000/api/  
- **Django admin:** http://localhost:8000/admin/  

Demo seed creates products and an admin user:

- Username: `admin`  
- Password: `admin-change-me` (change immediately)

Register a normal customer account from the UI to test checkout.

## Features

1. **Shop** — searchable, sortable product table (no images)  
2. **Cart** — add/update/remove; stock validated server-side  
3. **Auth** — register, login, JWT refresh, rate limiting  
4. **My orders** — purchase history with status badges  
5. **Admin** — all orders, filter by status, update delivery state  
6. **Security** — password validators, CORS, HTTPS flags in prod, atomic checkout, `select_for_update` on stock  

## API overview

| Method | Path | Auth | Purpose |
|--------|------|------|---------|
| POST | `/api/auth/register/` | Public | Create account |
| POST | `/api/auth/login/` | Public | Get access + refresh tokens |
| POST | `/api/auth/refresh/` | Public | Refresh access token |
| GET | `/api/auth/me/` | User | Current profile |
| GET | `/api/products/` | Public | Product list |
| GET/POST/PATCH/DELETE | `/api/cart/...` | User | Cart CRUD |
| POST | `/api/orders/checkout/` | User | Place order |
| GET | `/api/orders/` | User | Order history |
| GET/PATCH | `/api/orders/admin/...` | Staff | Admin dashboard |

## Project layout

```
backend/     Django apps: accounts, catalog, cart, orders
frontend/    React SPA
docker-compose.yml
deploy/      AWS free-tier deployment guide
```

## Code design notes

- **`orders/services.checkout`** — single `@transaction.atomic` block: locks product rows, verifies stock, snapshots `unit_price` on `OrderItem` (prices can change later without rewriting history), decrements stock, clears cart.  
- **`OrderItem.product_name` + `unit_price`** — denormalized snapshot pattern used by real stores.  
- **JWT in `localStorage`** — common for SPAs; refresh rotation + blacklist reduce stolen refresh token risk. For stricter setups, use httpOnly cookies + CSRF.  
- **Throttling** — `AnonRateThrottle` / `UserRateThrottle` on the API reduce brute-force and abuse.  

## Local dev without Docker

**Backend** (uses SQLite — no Postgres install needed):

```powershell
cd backend
copy .env.example .env.local
pip install -r requirements.txt
python manage.py migrate
python manage.py seed_demo
python manage.py runserver
```

If register fails with “Cannot reach the API”, the backend is not running on port 8000.
Password must be at least **8 characters** in dev mode.

**Frontend:**

```bash
cd frontend
npm install
set VITE_API_URL=http://localhost:8000
npm run dev
```

## Deploy to AWS

Step-by-step for beginners (RDS + EC2 + Docker): **[deploy/AWS_BEGINNER_GUIDE.md](deploy/AWS_BEGINNER_GUIDE.md)**

Production env template: [deploy/env.production.example](deploy/env.production.example)

## License

MIT — use freely for learning and portfolios.
