output "alb_url" {
  value = "http://${aws_lb.web.dns_name}"
}

output "upload_bucket" {
  value = aws_s3_bucket.uploads.bucket
}

output "import_queue_url" {
  value = aws_sqs_queue.imports.url
}

output "web_ecr_repository_url" {
  value = aws_ecr_repository.web.repository_url
}

output "worker_ecr_repository_url" {
  value = aws_ecr_repository.worker.repository_url
}

output "cognito_user_pool_id" {
  value = aws_cognito_user_pool.main.id
}

output "cognito_client_id" {
  value = aws_cognito_user_pool_client.web.id
}

output "cognito_domain" {
  value = "${var.cognito_domain_prefix}.auth.${var.aws_region}.amazoncognito.com"
}
