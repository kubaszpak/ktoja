# AI Project Plan

This document captures the agreed direction for `ktoja`.

## Product

Ktoja is a private digital identity explorer that helps users discover who recommendation algorithms might think they are from their own exported data.

The first MVP analyzes a user-provided YouTube Takeout zip and shows interests, recurring channels, repeated themes, viewing timeline, and a deterministic persona summary.

## Decisions

- First data source: YouTube Takeout zip.
- Data boundary: user-provided exports and official APIs only; no scraping, password collection, or ToS circumvention.
- Privacy: private by default, with user-controlled deletion.
- Auth: AWS Cognito.
- Application: Next.js fullstack TypeScript app.
- Repository: public pnpm monorepo.
- Persistence: S3 for temporary raw uploads and Postgres for normalized and derived data.
- Processing: SQS-backed worker, with a local database-polling fallback.
- Analysis: deterministic local analysis, English and Polish, without an LLM in v1.
- Taxonomy: curated categories combined with keyword/channel evidence.
- Deployment: ECS Fargate behind an ALB, managed by Terraform.
- Region: `eu-central-1`.
- CI/CD: GitHub Actions.
- Launch: ALB URL for smoke tests, then a custom domain and ACM HTTPS before real users upload data.

## MVP Success Criteria

1. A user can sign in.
2. A user can upload a YouTube Takeout zip.
3. The import is processed asynchronously.
4. The user can view a private identity dashboard.
5. The user can delete their stored data.

