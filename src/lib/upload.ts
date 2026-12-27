import { randomUUID } from 'node:crypto';
import path from 'node:path';
import { PutObjectCommand, type S3Client } from '@aws-sdk/client-s3';
import { env } from '../config/index.js';
import { AppError } from './errors.js';

// An in-memory file part read from a multipart request.
export interface ImageUpload {
  buffer: Buffer;
  filename: string;
  mimetype: string;
}

// Build the browser-facing URL for a stored object.
export function buildPublicObjectUrl(key: string): string {
  if (env.S3_PUBLIC_URL) {
    return `${env.S3_PUBLIC_URL.replace(/\/+$/, '')}/${key}`;
  }
  return `${env.S3_ENDPOINT.replace(/\/+$/, '')}/${env.S3_BUCKET}/${key}`;
}

// Upload one image to RustFS/S3 and return its public URL.
export async function uploadImage(
  s3: S3Client,
  image: ImageUpload,
  prefix: string,
): Promise<string> {
  if (!image.mimetype.startsWith('image/')) {
    throw new AppError('Only image files are allowed', 400);
  }

  // Keep only a short, safe extension from the original filename.
  const rawExt = path.extname(image.filename).toLowerCase();
  const ext = /^\.[a-z0-9]{1,8}$/.test(rawExt) ? rawExt : '';

  // Unique key so two uploads never overwrite each other.
  const key = `${prefix.replace(/\/+$/, '')}/${Date.now()}-${randomUUID()}${ext}`;

  await s3.send(
    new PutObjectCommand({
      Bucket: env.S3_BUCKET,
      Key: key,
      Body: image.buffer,
      ContentType: image.mimetype,
    }),
  );

  return buildPublicObjectUrl(key);
}
