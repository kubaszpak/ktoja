import { analyzeWatchHistory, parseTakeoutArchive } from "@ktoja/shared";
import { prisma } from "./db";
import { deleteUpload, readUpload } from "./storage";

export async function processImport(importJobId: string): Promise<void> {
  const job = await prisma.importJob.findUnique({ where: { id: importJobId } });

  if (!job) {
    throw new Error(`Import job ${importJobId} was not found.`);
  }

  await prisma.importJob.update({
    where: { id: job.id },
    data: { status: "processing", error: null },
  });

  try {
    const archive = await readUpload(job.s3Key);
    const events = parseTakeoutArchive(archive);

    await prisma.$transaction(async (tx) => {
      await tx.watchEvent.deleteMany({ where: { importJobId: job.id } });

      for (const event of events) {
        await tx.watchEvent.upsert({
          where: {
            userId_title_channel_watchedAt: {
              userId: job.userId,
              title: event.title,
              channel: event.channel,
              watchedAt: event.watchedAt,
            },
          },
          update: {
            importJobId: job.id,
            url: event.url ?? null,
          },
          create: {
            userId: job.userId,
            importJobId: job.id,
            title: event.title,
            channel: event.channel,
            url: event.url ?? null,
            watchedAt: event.watchedAt,
          },
        });
      }

      const storedEvents = await tx.watchEvent.findMany({
        where: { userId: job.userId },
        select: { title: true, channel: true, url: true, watchedAt: true },
      });
      const analysis = analyzeWatchHistory(storedEvents);

      await tx.interest.deleteMany({ where: { userId: job.userId } });
      await tx.interest.createMany({
        data: analysis.interests.map((interest) => ({
          userId: job.userId,
          name: interest.name,
          score: interest.score,
          confidence: interest.confidence,
          evidence: interest.evidence,
        })),
      });
      await tx.analysisSnapshot.create({
        data: {
          userId: job.userId,
          importJobId: job.id,
          summary: analysis,
        },
      });
      await tx.importJob.update({
        where: { id: job.id },
        data: {
          status: "completed",
          eventCount: events.length,
          completedAt: new Date(),
        },
      });
    });

    await deleteUpload(job.s3Key);
  } catch (error) {
    await prisma.importJob.update({
      where: { id: job.id },
      data: {
        status: "failed",
        error: error instanceof Error ? error.message : "Unknown import processing error",
      },
    });
    throw error;
  }
}
