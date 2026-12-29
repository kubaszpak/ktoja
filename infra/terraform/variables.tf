variable "project" {
  type    = string
  default = "ktoja"
}

variable "aws_region" {
  type    = string
  default = "eu-central-1"
}

variable "app_url" {
  type        = string
  description = "Public app URL. Use the ALB URL for smoke tests, then an HTTPS domain before real users."
  default     = "http://localhost:3000"
}

variable "web_image" {
  type        = string
  description = "Full ECR image URI for the web container."
}

variable "worker_image" {
  type        = string
  description = "Full ECR image URI for the worker container."
}

variable "db_username" {
  type    = string
  default = "ktoja"
}

variable "db_password" {
  type      = string
  sensitive = true
}

variable "cognito_domain_prefix" {
  type        = string
  description = "Globally unique Cognito hosted UI domain prefix."
}
