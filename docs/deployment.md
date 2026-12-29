# Deployment Notes

Production targets AWS `eu-central-1` with Terraform-managed infrastructure.

## Bootstrap

There is an unavoidable first-deploy ordering issue: Docker images need ECR repository URLs, and the ECR repositories are created by Terraform.

Recommended bootstrap:

1. Run `terraform -chdir=infra/terraform init`.
2. Apply only the ECR repositories, or temporarily provide placeholder image values:
   ```bash
   terraform -chdir=infra/terraform apply \
     -target=aws_ecr_repository.web \
     -target=aws_ecr_repository.worker \
     -var='web_image=placeholder' \
     -var='worker_image=placeholder' \
     -var='db_password=replace-me' \
     -var='cognito_domain_prefix=ktoja-yourname'
   ```
3. Add the ECR repository URLs to GitHub secrets:
   - `WEB_ECR_REPOSITORY_URL`
   - `WORKER_ECR_REPOSITORY_URL`
4. Configure GitHub OIDC deploy role secret:
   - `AWS_ROLE_TO_ASSUME`
5. Configure:
   - `DB_PASSWORD`
   - `COGNITO_DOMAIN_PREFIX`
   - GitHub environment variable `APP_URL`
6. Run the `Deploy` workflow.

Use the ALB URL only for smoke tests. Add a domain and ACM HTTPS before inviting real users to upload private exports.
