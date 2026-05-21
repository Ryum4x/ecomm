# AWS Deployment Guide (Beginner)

Deploy your E-Shop on AWS using:

- **RDS** — PostgreSQL database (free tier)
- **EC2** — one small server running Docker (API + website)

Estimated time: **1–2 hours** the first time.

---

## What you will have at the end

| URL | What it is |
|-----|------------|
| `http://YOUR_EC2_IP` | Shop website (React) |
| `http://YOUR_EC2_IP:8000/api/` | Django API |
| `http://YOUR_EC2_IP:8000/admin/` | Django built-in admin |

Example: EC2 IP `3.15.42.10` → shop at `http://3.15.42.10`

---

## Before you start — checklist

- [ ] AWS account ([aws.amazon.com](https://aws.amazon.com))
- [ ] Project on **GitHub** (easiest way to get code onto EC2), **or** you can upload a ZIP
- [ ] Windows: **PowerShell** or **Git Bash** for SSH
- [ ] Save passwords in a notes app — you will need them later

**Pick one AWS region** (e.g. `US East (N. Virginia)` / `us-east-1`) and use it for **both** RDS and EC2.

---

## Part 1 — Create the database (RDS)

### 1.1 Open RDS

1. Log in to [AWS Console](https://console.aws.amazon.com).
2. Top search bar → type **RDS** → open **Aurora and RDS**.
3. Left menu → **Databases** → orange button **Create database**.

### 1.2 Settings (important choices)

| Screen field | What to choose |
|--------------|----------------|
| **Creation method** | **Standard create** |
| **Engine type** | **PostgreSQL** (NOT Aurora) |
| **Engine version** | 16.x (default is fine) |
| **Templates** | **Free tier** (if shown) |
| **DB instance identifier** | `ecomm-db` |
| **Master username** | `ecomm` |
| **Master password** | Create a strong password → **save it** |
| **Confirm password** | Same again |

### 1.3 Instance and storage

| Field | Value |
|-------|--------|
| **DB instance class** | `db.t3.micro` or `db.t4g.micro` |
| **Storage** | 20 GiB (default) |
| **Storage autoscaling** | Optional off to stay in free tier |

### 1.4 Connectivity

| Field | Value |
|-------|--------|
| **Compute resource** | **Don’t connect to an EC2 compute resource** (we create EC2 separately) |
| **VPC** | Default VPC is OK |
| **Public access** | **No** |
| **VPC security group** | **Create new** → name it `ecomm-db-sg` |
| **Availability Zone** | No preference |
| **Database port** | `5432` |

### 1.5 Database name

| Field | Value |
|-------|--------|
| **Initial database name** | `ecomm` |

This must match `POSTGRES_DB=ecomm` in your server `.env`.

### 1.6 Create

- Click **Create database**.
- Wait **5–15 minutes** until **Status** = **Available**.

### 1.7 Save these values

On the database details page, copy:

| Name | Example | Your value |
|------|---------|------------|
| **Endpoint** | `ecomm-db.xxxx.us-east-1.rds.amazonaws.com` | __________ |
| **Port** | `5432` | __________ |
| **Master username** | `ecomm` | __________ |
| **Password** | (you chose it) | __________ |
| **DB name** | `ecomm` | __________ |

---

## Part 2 — Create the server (EC2)

### 2.1 Open EC2

1. Console search → **EC2** → **Launch instance**.

### 2.2 Name and OS

| Field | Value |
|-------|--------|
| **Name** | `ecomm-server` |
| **AMI** | **Amazon Linux 2023** (free tier eligible) |
| **Architecture** | 64-bit (x86) |

### 2.3 Instance type

| Field | Value |
|-------|--------|
| **Instance type** | `t2.micro` or `t3.micro` |

### 2.4 Key pair (for SSH login)

1. **Key pair** → **Create new key pair**.
2. Name: `ecomm-key`.
3. Type: **RSA**, format: **.pem** (Mac/Linux) or **.ppk** if you use PuTTY on Windows.
4. **Create** → downloads `ecomm-key.pem`.
5. **Store it safely** — you cannot download it again.

On Windows, move the file to e.g. `C:\Users\YourName\.ssh\ecomm-key.pem`.

### 2.5 Network settings — security group

Click **Edit** on network settings. Allow:

| Type | Port | Source | Why |
|------|------|--------|-----|
| SSH | 22 | **My IP** | You logging in |
| HTTP | 80 | **Anywhere** `0.0.0.0/0` | Website |
| Custom TCP | 8000 | **Anywhere** `0.0.0.0/0` | API (for beginners; lock down later) |

Security group name: e.g. `ecomm-server-sg`.

### 2.6 Storage

- **8–20 GiB** gp3 is enough.

### 2.7 Launch

- **Launch instance**.
- Wait until **Instance state** = **Running**.
- Copy **Public IPv4 address** → e.g. `3.15.42.10` → this is **YOUR_EC2_IP**.

---

## Part 3 — Let EC2 talk to RDS (security groups)

RDS is private. Only servers in the allowed security group can connect.

### 3.1 Edit database security group

1. **RDS** → **Databases** → click `ecomm-db`.
2. Under **Connectivity & security** → click the **VPC security group** link (e.g. `ecomm-db-sg`).
3. **Inbound rules** → **Edit inbound rules** → **Add rule**:

| Type | Port | Source |
|------|------|--------|
| PostgreSQL | 5432 | **Custom** → select **`ecomm-server-sg`** (EC2’s security group) |

4. **Save rules**.

Now only your EC2 server can reach the database.

---

## Part 4 — Put your code on GitHub (if not already)

On your PC:

```powershell
cd c:\Programming\cursors\ecomm
git init
git add .
git commit -m "Initial commit"
```

Create a repo on GitHub, then:

```powershell
git remote add origin https://github.com/YOUR_USERNAME/ecomm.git
git push -u origin main
```

Replace `YOUR_USERNAME` with your GitHub username.

---

## Part 5 — Connect to EC2 (SSH)

### Windows (PowerShell)

```powershell
cd C:\Users\YourName\.ssh
# Fix permissions if SSH complains (optional on Windows 10+):
icacls ecomm-key.pem /inheritance:r
icacls ecomm-key.pem /grant:r "$($env:USERNAME):(R)"

ssh -i ecomm-key.pem ec2-user@YOUR_EC2_IP
```

Replace `YOUR_EC2_IP` with your real IP.

First time: type `yes` when asked about fingerprint.

You should see a prompt like `[ec2-user@ip-172-... ~]$`.

---

## Part 6 — Install Docker on EC2

Run these commands **on the EC2 server** (after SSH):

```bash
sudo dnf update -y
sudo dnf install -y docker git
sudo systemctl enable --now docker
sudo usermod -aG docker ec2-user
```

**Log out and SSH in again** so Docker group applies:

```bash
exit
```

Then SSH back in, and verify:

```bash
docker --version
docker compose version
```

If `docker compose` is missing:

```bash
sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose
docker-compose --version
```

---

## Part 7 — Clone project and create `.env`

```bash
cd ~
git clone https://github.com/YOUR_USERNAME/ecomm.git
cd ecomm
```

### 7.1 Generate a secret key (on EC2)

```bash
python3 -c "import secrets; print(secrets.token_urlsafe(50))"
```

Copy the output.

### 7.2 Create production `.env`

```bash
nano .env
```

Paste (edit the ALL_CAPS parts):

```env
SECRET_KEY=paste-your-generated-secret-here
DEBUG=False
ALLOWED_HOSTS=YOUR_EC2_IP
CORS_ALLOWED_ORIGINS=http://YOUR_EC2_IP

USE_SQLITE=false
POSTGRES_DB=ecomm
POSTGRES_USER=ecomm
POSTGRES_PASSWORD=your-rds-password
POSTGRES_HOST=your-rds-endpoint-without-port
POSTGRES_PORT=5432

# Baked into frontend at build time — must match how users reach the API
VITE_API_URL=http://YOUR_EC2_IP:8000
```

- `POSTGRES_HOST` = RDS **Endpoint** only (no `:5432` on the end).
- Save in nano: **Ctrl+O**, Enter, **Ctrl+X**.

---

## Part 8 — Build and start the app

Still on EC2, in the `ecomm` folder:

```bash
docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d --build
```

First build can take **5–15 minutes**.

Check containers:

```bash
docker compose ps
```

You should see `backend`, `frontend`, and `db` — in production we use **RDS**, but compose may still start a local `db` container. For a cleaner setup, only RDS is required; the local `db` container is unused if `POSTGRES_HOST` points to RDS. You can ignore the extra `db` container for now, or stop it later.

Watch logs if something fails:

```bash
docker compose logs -f backend
```

Wait until you see Gunicorn running. **Ctrl+C** to stop following logs.

---

## Part 9 — Test in the browser

On your PC:

| Test | URL |
|------|-----|
| Shop | `http://YOUR_EC2_IP` |
| API products | `http://YOUR_EC2_IP:8000/api/products/` |
| Register / login | Use the shop UI |

### Admin login

1. `seed_demo` runs on backend start and creates:

   - Username: `admin`
   - Password: `admin-change-me`

2. Log in at the shop → you should see **Admin** in the nav.

3. **Change that password immediately** (Django admin or create a new superuser):

```bash
docker compose exec backend python manage.py changepassword admin
```

---

## Part 10 — If something goes wrong

### “This site can’t be reached” (port 80)

- EC2 security group must allow **HTTP 80** from `0.0.0.0/0`.
- Instance must be **Running**.
- On EC2: `docker compose ps` — `frontend` should be **Up**.

### API errors / empty shop

- Open `http://YOUR_EC2_IP:8000/api/products/` — should show JSON.
- Security group must allow **8000**.
- `VITE_API_URL` in `.env` must be `http://YOUR_EC2_IP:8000` (then **rebuild**):

```bash
docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d --build
```

### Database connection errors in backend logs

- `POSTGRES_HOST` = RDS endpoint (correct copy).
- RDS security group allows **5432** from **EC2 security group**.
- Username/password match what you set in RDS.
- `POSTGRES_DB=ecomm` matches **Initial database name** in RDS.

### “Invalid HTTP_HOST header”

- Add your EC2 IP to `ALLOWED_HOSTS` in `.env`, restart:

```bash
docker compose -f docker-compose.yml -f docker-compose.prod.yml restart backend
```

### CORS errors in browser console

- `CORS_ALLOWED_ORIGINS` must include `http://YOUR_EC2_IP` (no trailing slash).

---

## Part 11 — Later improvements (optional)

| Goal | What to do |
|------|------------|
| **HTTPS** | Buy/use a domain → **Certbot** on EC2 or **CloudFront** in front |
| **Custom domain** | Point DNS A record to EC2 IP |
| **Cheaper / cleaner DB** | Stop local `db` container; use only RDS |
| **Separate frontend** | Build React → **S3 + CloudFront**, API stays on EC2 or Elastic Beanstalk |

See also: [AWS_DEPLOY.md](./AWS_DEPLOY.md) for Elastic Beanstalk + S3 split layout.

---

## Quick reference — values you need

```
YOUR_EC2_IP          = EC2 Public IPv4
RDS_ENDPOINT         = RDS → Connectivity → Endpoint
RDS_PASSWORD         = password you set in Part 1
GITHUB_REPO          = https://github.com/YOU/ecomm.git
VITE_API_URL         = http://YOUR_EC2_IP:8000
ALLOWED_HOSTS        = YOUR_EC2_IP
CORS_ALLOWED_ORIGINS = http://YOUR_EC2_IP
```

---

## Cost reminder

New AWS accounts often get **12 months free tier** for `t2.micro` EC2 and `db.t3.micro` RDS (within hourly limits). Set a **billing alarm** in AWS **Billing** → **Budgets** so you get email if spend exceeds e.g. $5.

You did it when the shop loads from your EC2 IP and you can log in as admin.
