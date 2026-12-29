CREATE TYPE "ImportStatus" AS ENUM ('uploaded', 'queued', 'processing', 'completed', 'failed');

CREATE TABLE "User" (
  "id" TEXT NOT NULL,
  "cognitoSubject" TEXT NOT NULL,
  "email" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "ImportJob" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "status" "ImportStatus" NOT NULL DEFAULT 'uploaded',
  "s3Key" TEXT NOT NULL,
  "error" TEXT,
  "eventCount" INTEGER NOT NULL DEFAULT 0,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  "completedAt" TIMESTAMP(3),
  CONSTRAINT "ImportJob_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "WatchEvent" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "importJobId" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "channel" TEXT,
  "url" TEXT,
  "watchedAt" TIMESTAMP(3) NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "WatchEvent_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Interest" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "score" DOUBLE PRECISION NOT NULL,
  "confidence" DOUBLE PRECISION NOT NULL,
  "evidence" JSONB NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "Interest_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "AnalysisSnapshot" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "importJobId" TEXT NOT NULL,
  "summary" JSONB NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "AnalysisSnapshot_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "User_cognitoSubject_key" ON "User"("cognitoSubject");
CREATE INDEX "ImportJob_userId_createdAt_idx" ON "ImportJob"("userId", "createdAt");
CREATE INDEX "ImportJob_status_createdAt_idx" ON "ImportJob"("status", "createdAt");
CREATE UNIQUE INDEX "WatchEvent_userId_title_channel_watchedAt_key" ON "WatchEvent"("userId", "title", "channel", "watchedAt");
CREATE INDEX "WatchEvent_userId_watchedAt_idx" ON "WatchEvent"("userId", "watchedAt");
CREATE INDEX "WatchEvent_importJobId_idx" ON "WatchEvent"("importJobId");
CREATE INDEX "Interest_userId_score_idx" ON "Interest"("userId", "score");
CREATE INDEX "AnalysisSnapshot_userId_createdAt_idx" ON "AnalysisSnapshot"("userId", "createdAt");

ALTER TABLE "ImportJob" ADD CONSTRAINT "ImportJob_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "WatchEvent" ADD CONSTRAINT "WatchEvent_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "WatchEvent" ADD CONSTRAINT "WatchEvent_importJobId_fkey" FOREIGN KEY ("importJobId") REFERENCES "ImportJob"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Interest" ADD CONSTRAINT "Interest_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "AnalysisSnapshot" ADD CONSTRAINT "AnalysisSnapshot_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
