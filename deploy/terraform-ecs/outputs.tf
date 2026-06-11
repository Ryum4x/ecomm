output "backend_ecr_repository_url" {
  value = aws_ecr_repository.backend.repository_url
}

output "frontend_ecr_repository_url" {
  value = aws_ecr_repository.frontend.repository_url
}

output "rds_endpoint" {
  value = aws_db_instance.postgres.address
}

output "postgres_engine_version" {
  value = aws_db_instance.postgres.engine_version
}

output "load_balancer_dns" {
  value = var.deploy_services ? aws_lb.main[0].dns_name : null
}

output "app_url" {
  value = var.deploy_services ? "http://${aws_lb.main[0].dns_name}" : null
}
