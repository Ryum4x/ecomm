# Deploy on Render

Deploy **LOOM** with:

- **PostgreSQL** (free tier database)
- **Web Service** — Django API (`loom-api`)
- **Static Site** — React frontend (`loom-frontend`)

---

## Option A — Blueprint (easiest)

1. Push your code to **GitHub**.
2. Go to [render.com](https://render.com) → sign up / log in.
3. Click **New +** → **Blueprint**.
4. Connect your GitHub repo (`ecomm`).
5. Render reads `render.yaml` at the repo root.
6. Click **Apply** — wait ~10–15 minutes for first deploy.

When finished you get two URLs:

| Service | Example URL |
|---------|-------------|
| Frontend (shop) | `https://loom-frontend.onrender.com` |
| API | `https://loom-api.onrender.com` |

### After deploy

1. Open the **frontend** URL in your browser.
2. Log in as admin:
   - Username: `admin`
   - Password: `admin-change-me`
3. **Change the admin password** immediately (Profile or Django admin).

### Free tier notes

- Services **spin down after ~15 min** of no traffic — first visit may take 30–60 seconds.
- PostgreSQL free DB expires after 90 days (Render will email you).
- Upgrade to paid plans for always-on production.

---

## Option B — Manual setup

### 1. PostgreSQL database

1. **New +** → **PostgreSQL**
2. Name: `loom-db`, plan: **Free**
3. Create → copy **Internal Database URL** (or External if needed)

### 2. Backend (Django API)

1. **New +** → **Web Service**
2. Connect repo, **Root Directory**: `backend`
3. Runtime: **Python 3**
4. **Build command:**

   ```bash
   pip install -r requirements.txt && python manage.py collectstatic --noinput
   ```

5. **Start command:**

   ```bash
   python manage.py migrate --noinput && python manage.py seed_demo && gunicorn config.wsgi:application --bind 0.0.0.0:$PORT
   ```

6. **Environment variables:**

   | Key | Value |
   |-----|--------|
   | `PYTHON_VERSION` | `3.12.0` |
   | `SECRET_KEY` | long random string |
   | `DEBUG` | `False` |
   | `USE_SQLITE` | `false` |
   | `SECURE_SSL_REDIRECT` | `False` |
   | `DATABASE_URL` | paste from Postgres dashboard |
   | `CORS_ALLOWED_ORIGINS` | `https://YOUR-FRONTEND.onrender.com` |

7. **Health Check Path:** `/api/health/`
8. Deploy → note API URL: `https://loom-api.onrender.com`

### 3. Frontend (React)

1. **New +** → **Static Site**
2. Connect repo, **Root Directory**: `frontend`
3. **Build command:**

   ```bash
   npm ci && npm run build
   ```

4. **Publish directory:** `dist`
5. **Environment variable:**

   | Key | Value |
   |-----|--------|
   | `VITE_API_URL` | `https://loom-api.onrender.com` (your API URL, no trailing slash) |

6. **Redirects/Rewrites** (SPA routing):

   | Source | Destination |
   |--------|-------------|
   | `/*` | `/index.html` |

7. Deploy → open your static site URL.

### 4. Update CORS

Go back to **loom-api** → Environment → set:

```
CORS_ALLOWED_ORIGINS=https://loom-frontend.onrender.com
```

(use your real frontend URL). Redeploy API if needed.

---

## Verify deployment

| Test | URL |
|------|-----|
| API health | `https://loom-api.onrender.com/api/health/` |
| Products | `https://loom-api.onrender.com/api/products/` |
| Shop | `https://loom-frontend.onrender.com` |

---

## Troubleshooting

### "Cannot reach the API" on login

- Check `VITE_API_URL` on the static site matches the API URL exactly (`https://...`, no `/` at end).
- Rebuild frontend after changing `VITE_API_URL`.

### CORS errors in browser console

- Set `CORS_ALLOWED_ORIGINS` on the API to your frontend URL (`https://...`).
- Redeploy API.

### 502 / service unavailable

- Free tier woke from sleep — wait 60 seconds and refresh.
- Check **Logs** tab on Render for migrate/gunicorn errors.

### Database connection failed

- Use `DATABASE_URL` from Render Postgres (Internal URL for services in same region).
- Ensure `USE_SQLITE=false`.

### Static files / admin CSS missing

- Build command must include `collectstatic`.
- Whitenoise is already configured in Django.

---

## Redeploy after code changes

Push to GitHub — Render auto-deploys if enabled.

Manual: service → **Manual Deploy** → **Deploy latest commit**.

---

## Destroy everything

Render Dashboard → each service → **Settings** → **Delete**  
Delete the PostgreSQL database too to avoid surprises.
