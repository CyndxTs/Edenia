import { S3Client } from "@aws-sdk/client-s3";
let client: S3Client | undefined;
export function s3() {
  client ??= new S3Client({
    endpoint: process.env.S3_ENDPOINT_URL,
    region: process.env.S3_REGION || "us-east-2",
    credentials: { accessKeyId: process.env.S3_ACCESS_KEY_ID ?? "", secretAccessKey: process.env.S3_SECRET_ACCESS_KEY ?? "" },
    forcePathStyle: true,
  });
  return client;
}
export const BUCKET = () => process.env.S3_BUCKET || "uploads";
