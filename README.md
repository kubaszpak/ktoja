# Ktoja

Ktoja is a fullstack portfolio MVP for exploring what recommendation algorithms might infer from a user's own exported data. The first version analyzes a private YouTube Takeout upload and produces a deterministic identity dashboard.

## MVP

- Cognito-backed private accounts.
- YouTube Takeout zip upload.
- Asynchronous import processing through SQS and a worker.
- S3 for temporary raw archives.
- Postgres + Prisma for normalized events and analysis outputs.
- Deterministic English/Polish text analysis, no LLM in v1.
- User-controlled data deletion.
- AWS ECS Fargate infrastructure managed with Terraform.

## Local Development

This repository expects pnpm.

```bash
corepack enable
pnpm install
cp .env.example .env
docker compose up -d postgres
pnpm db:generate
pnpm db:migrate
pnpm dev
```

Run the worker in another shell:

```bash
pnpm dev:worker
```

Create a tiny synthetic Takeout zip for local smoke testing:

```bash
pnpm sample:takeout
```

## Repository Layout

- `apps/web` - Next.js app, API routes, upload flow, dashboard.
- `apps/worker` - import worker for parsing Takeout archives and generating analysis.
- `packages/shared` - shared schemas, parser, analysis engine, and types.
- `prisma` - database schema and migrations.
- `infra/terraform` - AWS infrastructure.
- `docs` - product memory for future agents and contributors.

## Data Boundary

Ktoja only uses user-provided exports and official APIs. It does not scrape platforms, ask for user passwords, or attempt to bypass platform controls.
