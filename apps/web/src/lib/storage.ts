import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { env } from "./env";

const s3 = new S3Client({ region: env.AWS_REGION });

export async function storeUpload(key: string, bytes: Uint8Array): Promise<void> {
  if (process.env.NODE_ENV === "development" && !process.env.UPLOAD_BUCKET_REAL) {
    const target = path.join(process.cwd(), env.LOCAL_UPLOAD_DIR, key);
    await mkdir(path.dirname(target), { recursive: true });
    await writeFile(target, bytes);
    return;
  }

  await s3.send(
    new PutObjectCommand({
      Bucket: env.UPLOAD_BUCKET,
      Key: key,
      Body: bytes,
      ContentType: "application/zip",
      ServerSideEncryption: "AES256",
    }),
  );
}
