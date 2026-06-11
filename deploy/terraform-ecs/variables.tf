variable "aws_region" {
  description = "AWS region for all resources."
  type        = string
  default     = "ap-northeast-1"
}

variable "app_name" {
  description = "Name prefix for ECS resources."
  type        = string
  default     = "ecomm"
}

variable "db_name" {
  description = "PostgreSQL database name."
  type        = string
  default     = "ecomm"
}

variable "db_username" {
  description = "PostgreSQL username."
  type        = string
  default     = "ecomm"
}

variable "db_password" {
  description = "PostgreSQL password."
  type        = string
  sensitive   = true
}

variable "db_engine_major_version" {
  description = "PostgreSQL major version; Terraform picks latest minor in your region."
  type        = string
  default     = "16"
}

variable "db_instance_class" {
  description = "RDS instance class."
  type        = string
  default     = "db.t3.micro"
}

variable "db_backup_retention_period" {
  description = "RDS backup retention days (set 0 for strict free-tier plans)."
  type        = number
  default     = 0
}

variable "db_allocated_storage" {
  description = "RDS initial storage in GiB."
  type        = number
  default     = 20
}

variable "db_max_allocated_storage" {
  description = "RDS max autoscale storage in GiB."
  type        = number
  default     = 50
}

variable "backend_cpu" {
  description = "ECS Fargate CPU units for backend (256, 512, 1024, 2048)."
  type        = number
  default     = 512
}

variable "backend_memory" {
  description = "ECS Fargate memory (MiB) for backend."
  type        = number
  default     = 1024
}

variable "frontend_cpu" {
  description = "ECS Fargate CPU units for frontend."
  type        = number
  default     = 256
}

variable "frontend_memory" {
  description = "ECS Fargate memory (MiB) for frontend."
  type        = number
  default     = 512
}

variable "ecs_desired_count" {
  description = "Number of tasks per service (1 is enough for learning)."
  type        = number
  default     = 1
}

variable "deploy_services" {
  description = "Set false for bootstrap, true after pushing images."
  type        = bool
  default     = false
}

variable "backend_image_tag" {
  description = "ECR backend image tag."
  type        = string
  default     = "latest"
}

variable "frontend_image_tag" {
  description = "ECR frontend image tag."
  type        = string
  default     = "latest"
}
