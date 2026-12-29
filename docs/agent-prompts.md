# Agent Prompts

Use these prompts as sequential implementation or refinement tasks.

## 1. Repository Foundation

Initialize or refine the pnpm monorepo for `ktoja` with TypeScript, Next.js, worker, shared package, Terraform, linting, README, `.gitignore`, and concise docs. Preserve the product decisions in `docs`.

## 2. Local Development

Make local setup smooth: Docker Compose Postgres, Prisma migrations, seeded sample data, health checks, and documented environment variables.

## 3. Authentication

Complete AWS Cognito auth using the authorization code flow, secure cookies, protected dashboard routes, and local development login.

## 4. Upload And Import Jobs

Harden YouTube Takeout upload, S3 storage, import job creation, SQS enqueueing, status polling, and user ownership checks.

## 5. Worker And Parser

Improve the worker for SQS retries, malformed archives, duplicate handling, and raw archive deletion after successful processing.

## 6. Analysis Engine

Expand deterministic English/Polish analysis with better taxonomy seeds, phrase extraction, evidence scoring, and dashboard-ready summaries.

## 7. Dashboard

Polish the private dashboard for status, interests, channels, themes, timeline, persona summary, empty states, and deletion UX.

## 8. Terraform

Review and harden AWS Terraform for low-but-real cost, least-privilege IAM, ECS, ALB, RDS, S3, SQS, Cognito, CloudWatch, and production outputs.

## 9. CI/CD

Complete GitHub Actions for lint, typecheck, tests, Docker image builds, ECR pushes, Terraform plan, and manually approved production apply.

## 10. HTTPS

Add custom domain support with ACM validation, HTTPS listener, secure cookies, and production Cognito callback/logout URLs.
