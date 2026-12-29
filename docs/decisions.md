# Decisions

## 2026-06-10 Initial Product And Architecture

- First source: YouTube Takeout zip.
- Privacy: private by default.
- Data acquisition: official exports/APIs only.
- Auth: AWS Cognito.
- App shape: Next.js fullstack app.
- Deployment: ECS Fargate behind an ALB.
- Storage: S3 for raw uploads, Postgres for normalized data and analysis.
- Processing: SQS-backed worker.
- Analysis: deterministic local text analysis, English + Polish.
- Taxonomy: curated seed categories plus keyword/channel clustering.
- Repository: public pnpm monorepo.
- AWS region: `eu-central-1`.
- Launch: ALB URL for smoke tests, domain + ACM HTTPS before real users.
