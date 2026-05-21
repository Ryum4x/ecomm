# Deploy on AWS (Free Tier)

This guide targets a **realistic but cost-conscious** setup using services that fit the [AWS Free Tier](https://aws.amazon.com/free/):

| Component | AWS service | Free tier notes |
|-----------|-------------|-----------------|
| Database | **RDS PostgreSQL** (db.t3.micro or db.t4g.micro) | 750 hrs/month for 12 months (new accounts) |
| API | **Elastic Beanstalk** or **ECS Fargate** | EB t3.micro / Fargate has limited free hours |
| Frontend | **S3 + CloudFront** | Static build from Vite |
| Secrets | **Systems Manager Parameter Store** | Free standard parameters |

Alternative all-in-one: run **one EC2 t2.micro/t3.micro** with Docker Compose (simplest for learning; less “cloud native”).

---

## 1. Prepare production settings

1. Generate a strong `SECRET_KEY` and store it in Parameter Store or EB environment variables.  
2. Set `DEBUG=False`.  
3. Set `ALLOWED_HOSTS` to your API domain (e.g. `api.yourdomain.com`).  
4. Set `CORS_ALLOWED_ORIGINS` to your frontend URL (e.g. `https://shop.yourdomain.com`).  
5. Use RDS endpoint for `POSTGRES_HOST`, with a strong password.

The backend already enables HTTPS security headers when `DEBUG=False` (see `backend/config/settings.py`).

---

## 2. RDS PostgreSQL

1. AWS Console → RDS → Create database → PostgreSQL 16.  
2. Template: **Free tier** (if available).  
3. Instance: `db.t3.micro`, single-AZ, 20 GB storage.  
4. Note: endpoint, port, database name, username, password.  
5. Security group: allow inbound **5432** only from your API security group (not `0.0.0.0/0`).

---

## 3. Backend on Elastic Beanstalk (recommended for beginners)

1. Build and push backend image to **ECR**, or use EB’s Python platform with `requirements.txt`.  
2. Create EB application → Web server environment → Docker or Python 3.12.  
3. Environment variables (Configuration → Software):

   ```
   SECRET_KEY=...
   DEBUG=False
   ALLOWED_HOSTS=api.yourdomain.com
   CORS_ALLOWED_ORIGINS=https://shop.yourdomain.com
   POSTGRES_HOST=your-rds.xxx.rds.amazonaws.com
   POSTGRES_DB=ecomm
   POSTGRES_USER=...
   POSTGRES_PASSWORD=...
   ```

4. Run migrations once (EB SSH or one-off command):

   ```bash
   python manage.py migrate
   python manage.py seed_demo
   python manage.py createsuperuser
   ```

5. Attach an **Application Load Balancer** with HTTPS (ACM certificate).

**Why EB:** handles scaling hooks, health checks, and rolling deploys without managing EC2 patches manually.

---

## 4. Frontend on S3 + CloudFront

```bash
cd frontend
npm ci
VITE_API_URL=https://api.yourdomain.com npm run build
aws s3 sync dist/ s3://your-shop-bucket --delete
```

1. Create S3 bucket (block public access; use CloudFront OAC).  
2. Create CloudFront distribution → origin = S3 → default root `index.html`.  
3. Add **custom error response**: 403/404 → `/index.html` (SPA routing).  
4. Invalidate cache after deploy: `aws cloudfront create-invalidation ...`

---

## 5. Simpler path: single EC2 + Docker Compose

1. Launch **EC2 t2.micro** (Amazon Linux 2023), free tier eligible.  
2. Install Docker and Docker Compose.  
3. Clone repo, copy `.env` with RDS credentials.  
4. Expose ports 80/443 via nginx reverse proxy + Let’s Encrypt (Certbot).  
5. `docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d`

Good for portfolios; migrate to EB/ECS when you need zero-downtime deploys.

---

## 6. Security checklist before go-live

- [ ] Unique `SECRET_KEY`, never in git  
- [ ] `DEBUG=False`  
- [ ] HTTPS everywhere (ALB or CloudFront)  
- [ ] RDS not publicly accessible  
- [ ] Security groups: least privilege  
- [ ] Change default `admin` password from seed  
- [ ] Enable RDS automated backups (free tier includes backup storage limits)  
- [ ] CloudWatch alarms on 5xx errors (optional)

---

## 7. Estimated monthly cost (after free tier expires)

If you stay on micro instances and low traffic: roughly **$15–35/month** (RDS + small EC2/EB + minimal CloudFront). Stay within free tier limits during the first 12 months to pay **$0** for eligible usage.

---

## 8. CI/CD (optional)

GitHub Actions:

1. On push to `main`: run tests, build Docker images, push to ECR.  
2. Deploy EB or run `docker compose pull && up` on EC2 via SSM.

This repo does not include Actions YAML so you can choose EB vs EC2 first.
