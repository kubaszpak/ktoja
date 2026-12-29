# Architecture

Ktoja is a pnpm monorepo with a Next.js web app, a TypeScript worker, shared analysis code, Prisma/Postgres persistence, and Terraform-managed AWS infrastructure.

## Runtime Flow

1. A Cognito-authenticated user uploads a YouTube Takeout zip.
2. The web app writes the raw archive to S3 and creates an `ImportJob`.
3. The web app enqueues the job on SQS.
4. The worker downloads the archive, extracts YouTube history files, parses watch events, stores normalized rows, computes an analysis snapshot, and deletes the raw archive.
5. The dashboard reads the latest completed analysis for the signed-in user.

## Storage

- Raw archives: S3, temporary, deleted after successful processing.
- Normalized watch events: Postgres.
- Analysis snapshots and interests: Postgres.

## AWS Region

Production targets `eu-central-1`.
