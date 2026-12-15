// ./src/lib/s3.ts
import { PutObjectCommand, S3Client } from '@aws-sdk/client-s3';

function getS3Config() {
  const endpoint = process.env.S3_ENDPOINT || 'https://t3.storage.dev';
  const accessKeyId = process.env.S3_ACCESS_KEY_ID || '';
  const secretAccessKey = process.env.S3_SECRET_ACCESS_KEY || '';
  const bucket = process.env.S3_BUCKET || '';
  const publicBaseUrl = process.env.S3_PUBLIC_URL || '';

  return { endpoint, accessKeyId, secretAccessKey, bucket, publicBaseUrl };
}

export function isS3Configured(): boolean {
  const { accessKeyId, secretAccessKey, bucket } = getS3Config();
  return Boolean(accessKeyId && secretAccessKey && bucket);
}

function sanitizeFileName(name: string): string {
  return name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9._-]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

export async function uploadProductImage(params: {
  buffer: Buffer;
  fileName: string;
  contentType: string;
}): Promise<{ key: string; url: string }> {
  const { endpoint, accessKeyId, secretAccessKey, bucket, publicBaseUrl } = getS3Config();

  if (!accessKeyId || !secretAccessKey || !bucket) {
    throw new Error(
      'Faltan variables S3_ACCESS_KEY_ID, S3_SECRET_ACCESS_KEY o S3_BUCKET en el archivo .env.'
    );
  }

  const client = new S3Client({
    region: 'auto',
    endpoint,
    forcePathStyle: true,
    credentials: {
      accessKeyId,
      secretAccessKey,
    },
  });

  const safeName = sanitizeFileName(params.fileName) || 'camiseta.webp';
  const key = `products/${Date.now()}-${safeName}`;

  await client.send(
    new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      Body: params.buffer,
      ContentType: params.contentType,
      ACL: 'public-read',
    })
  );

  const cleanEndpoint = endpoint.replace(/\/$/, '');
  const cleanPublicBase = publicBaseUrl.replace(/\/$/, '');
  const url = cleanPublicBase ? `${cleanPublicBase}/${key}` : `${cleanEndpoint}/${bucket}/${key}`;

  return { key, url };
}
