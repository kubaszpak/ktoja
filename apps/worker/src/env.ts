import { z } from "zod";

const envSchema = z.object({
  DATABASE_URL: z.string().min(1),
  AWS_REGION: z.string().default("eu-central-1"),
  UPLOAD_BUCKET: z.string().default("ktoja-local-uploads"),
  IMPORT_QUEUE_URL: z.string().optional(),
  LOCAL_UPLOAD_DIR: z.string().default("../../uploads"),
  WORKER_POLL_INTERVAL_MS: z.coerce.number().default(5000),
});

export const env = envSchema.parse(process.env);
