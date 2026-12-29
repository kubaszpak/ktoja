import { SendMessageCommand, SQSClient } from "@aws-sdk/client-sqs";
import type { ImportQueueMessage } from "@ktoja/shared";
import { env } from "./env";

const sqs = new SQSClient({ region: env.AWS_REGION });

export async function enqueueImport(message: ImportQueueMessage): Promise<void> {
  if (!env.IMPORT_QUEUE_URL) {
    return;
  }

  await sqs.send(
    new SendMessageCommand({
      QueueUrl: env.IMPORT_QUEUE_URL,
      MessageBody: JSON.stringify(message),
    }),
  );
}
