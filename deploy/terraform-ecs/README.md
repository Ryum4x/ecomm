# Terraform ECS Fargate Deployment

This template deploys your app automatically to AWS:

- VPC + subnets + security groups
- PostgreSQL RDS
- ECR repositories for backend/frontend images
- ECS Fargate services (backend + frontend)
- ALB with routing:
  - `/api/*`, `/admin/*`, `/static/*` -> backend
  - everything else -> frontend

## Prerequisites

- AWS CLI configured (`aws configure`)
- Terraform >= 1.6
- Docker installed
- Logged into AWS account with permission to create VPC/ECS/ECR/RDS/IAM/ALB

## 1) Bootstrap infrastructure (without ECS services)

```bash
cd deploy/terraform-ecs
terraform init
terraform apply -var="db_password=CHANGE_ME_STRONG_PASSWORD" -var="deploy_services=false"
```

Get repository URLs after apply:

```bash
terraform output backend_ecr_repository_url
terraform output frontend_ecr_repository_url
```

## 2) Build and push Docker images to ECR

Set shell variables first:

```bash
AWS_REGION=ap-northeast-1
ACCOUNT_ID=$(aws sts get-caller-identity --query Account --output text)
BACKEND_REPO="${ACCOUNT_ID}.dkr.ecr.${AWS_REGION}.amazonaws.com/ecomm-backend"
FRONTEND_REPO="${ACCOUNT_ID}.dkr.ecr.${AWS_REGION}.amazonaws.com/ecomm-frontend"
```

Login to ECR:

```bash
aws ecr get-login-password --region ${AWS_REGION} | docker login --username AWS --password-stdin "${ACCOUNT_ID}.dkr.ecr.${AWS_REGION}.amazonaws.com"
```

Build and push backend:

```bash
cd ../../backend
docker build -t ${BACKEND_REPO}:latest .
docker push ${BACKEND_REPO}:latest
```

Build and push frontend.
Important: set `VITE_API_URL` empty so frontend calls `/api` on same domain.

```bash
cd ../frontend
docker build -f Dockerfile.prod --build-arg VITE_API_URL= -t ${FRONTEND_REPO}:latest .
docker push ${FRONTEND_REPO}:latest
```

## 3) Deploy ECS services

```bash
cd ../deploy/terraform-ecs
terraform apply -var="db_password=CHANGE_ME_STRONG_PASSWORD" -var="deploy_services=true"

If your account has strict free-tier limits, also pass:

```bash
-var="db_backup_retention_period=0"
```

### Using AWS credits ($200, etc.)

Copy the credits profile and edit your password:

```bash
copy terraform.tfvars.credits.example terraform.tfvars
```

Then run `terraform apply` (no need for `db_backup_retention_period=0`).

| Setting | Free-tier lean | With credits (example file) |
|---------|----------------|-----------------------------|
| RDS class | `db.t3.micro` | `db.t3.small` |
| Backups | 0 days | 7 days |
| Backend ECS | 512 CPU / 1 GB RAM | 1024 CPU / 2 GB RAM |
| DB storage | 20 GB | 30 GB (autoscale to 100) |

Set a **billing alarm** in AWS anyway so you know when credits run low.
```

Get app URL:

```bash
terraform output app_url
```

## 4) Verify

- Open `app_url` in browser
- Register/login normally
- Default admin user is created by backend startup seed:
  - username: `admin`
  - password: `admin-change-me`
- Change admin password immediately from Django admin or management command

## Notes

- This is a practical starter setup, not full production hardening.
- ALB is HTTP only in this template. Add ACM + HTTPS listener for production.
- RDS costs money outside free-tier limits. Monitor billing.

## Destroy everything

```bash
terraform destroy -var="db_password=CHANGE_ME_STRONG_PASSWORD"
```
