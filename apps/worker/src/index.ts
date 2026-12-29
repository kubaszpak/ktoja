import { DeleteMessageCommand, ReceiveMessageCommand, SQSClient } from "@aws-sdk/client-sqs";
import type { ImportQueueMessage } from "@ktoja/shared";
import { env } from "./env";
import { prisma } from "./db";
import { processImport } from "./processor";

const sqs = new SQSClient({ region: env.AWS_REGION });

async function main() {
  console.log("ktoja worker started");

  for (;;) {
    if (env.IMPORT_QUEUE_URL) {
      await pollSqs();
    } else {
      await processQueuedDatabaseJobs();
      await sleep(env.WORKER_POLL_INTERVAL_MS);
    }
  }
}

async function pollSqs() {
  const response = await sqs.send(
    new ReceiveMessageCommand({
      QueueUrl: env.IMPORT_QUEUE_URL,
      MaxNumberOfMessages: 5,
      WaitTimeSeconds: 10,
    }),
  );

  for (const message of response.Messages ?? []) {
    if (!message.Body || !message.ReceiptHandle) {
      continue;
    }

    const payload = JSON.parse(message.Body) as ImportQueueMessage;
    await processImport(payload.importJobId);
    await sqs.send(
      new DeleteMessageCommand({
        QueueUrl: env.IMPORT_QUEUE_URL,
        ReceiptHandle: message.ReceiptHandle,
      }),
    );
  }
}

async function processQueuedDatabaseJobs() {
  const jobs = await prisma.importJob.findMany({
    where: { status: "queued" },
    orderBy: { createdAt: "asc" },
    take: 3,
  });

  for (const job of jobs) {
    await processImport(job.id).catch((error) => {
      console.error(`Import ${job.id} failed`, error);
    });
  }
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
