import { z } from "zod";

const envSchema = z.object({
  DATABASE_URL: z.string().min(1),
  AWS_REGION: z.string().default("eu-central-1"),
  UPLOAD_BUCKET: z.string().default("ktoja-local-uploads"),
  IMPORT_QUEUE_URL: z.string().optional(),
  LOCAL_UPLOAD_DIR: z.string().default("../../uploads"),
  COGNITO_USER_POOL_ID: z.string().optional(),
  COGNITO_CLIENT_ID: z.string().optional(),
  COGNITO_ISSUER: z.string().optional(),
  COGNITO_DOMAIN: z.string().optional(),
  AUTH_COOKIE_NAME: z.string().default("ktoja_session"),
  NEXT_PUBLIC_APP_URL: z.string().default("http://localhost:3000"),
});

export const env = envSchema.parse(process.env);
