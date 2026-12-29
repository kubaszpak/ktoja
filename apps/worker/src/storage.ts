import { DeleteObjectCommand, GetObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { readFile, rm } from "node:fs/promises";
import path from "node:path";
import { env } from "./env";

const s3 = new S3Client({ region: env.AWS_REGION });

export async function readUpload(key: string): Promise<Uint8Array> {
  if (process.env.NODE_ENV === "development" && !process.env.UPLOAD_BUCKET_REAL) {
    return readFile(path.join(process.cwd(), env.LOCAL_UPLOAD_DIR, key));
  }

  const response = await s3.send(new GetObjectCommand({ Bucket: env.UPLOAD_BUCKET, Key: key }));
  const bytes = await response.Body?.transformToByteArray();

  if (!bytes) {
    throw new Error(`Upload ${key} was empty or missing.`);
  }

  return bytes;
}

export async function deleteUpload(key: string): Promise<void> {
  if (process.env.NODE_ENV === "development" && !process.env.UPLOAD_BUCKET_REAL) {
    await rm(path.join(process.cwd(), env.LOCAL_UPLOAD_DIR, key), { force: true });
    return;
  }

  await s3.send(new DeleteObjectCommand({ Bucket: env.UPLOAD_BUCKET, Key: key }));
}
