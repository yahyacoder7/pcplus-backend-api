import { config as loadEnv } from 'dotenv';

loadEnv();

export interface Env {
  PORT: number;
  NODE_ENV: string;
  CLIENT_ORIGIN: string;
  MONGODB_URI: string;
  JWT_SECRET: string;
  COOKIE_SECRET: string;
  S3_ENDPOINT: string;
  S3_REGION: string;
  S3_ACCESS_KEY: string;
  S3_SECRET_KEY: string;
  S3_BUCKET: string;
  S3_FORCE_PATH_STYLE: boolean;
  S3_PUBLIC_URL: string;
  S3_BUFFER_PROFILE: string;
}

const requiredSecrets = [
  'MONGODB_URI',
  'JWT_SECRET',
  'COOKIE_SECRET',
  'S3_ACCESS_KEY',
  'S3_SECRET_KEY',
  'S3_BUCKET',
] as const;

const missing = requiredSecrets.filter((key) => {
  const value = process.env[key];
  return typeof value !== 'string' || value.trim() === '';
});

if (missing.length > 0) {
  throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
}

const port = Number(process.env.PORT ?? 5000);
if (!Number.isInteger(port) || port <= 0 || port > 65535) {
  throw new Error('PORT must be an integer between 1 and 65535');
}

function requireEnv(key: (typeof requiredSecrets)[number]): string {
  return (process.env[key] as string).trim();
}

export const env: Env = Object.freeze({
  PORT: port,
  NODE_ENV: process.env.NODE_ENV ?? 'development',
  CLIENT_ORIGIN: process.env.CLIENT_ORIGIN ?? 'http://localhost:5173',
  MONGODB_URI: requireEnv('MONGODB_URI'),
  JWT_SECRET: requireEnv('JWT_SECRET'),
  COOKIE_SECRET: requireEnv('COOKIE_SECRET'),
  S3_ENDPOINT: process.env.S3_ENDPOINT ?? 'http://localhost:9000',
  S3_REGION: process.env.S3_REGION ?? 'us-east-1',
  S3_ACCESS_KEY: requireEnv('S3_ACCESS_KEY'),
  S3_SECRET_KEY: requireEnv('S3_SECRET_KEY'),
  S3_BUCKET: requireEnv('S3_BUCKET'),
  S3_FORCE_PATH_STYLE: process.env.S3_FORCE_PATH_STYLE === 'true',
  S3_PUBLIC_URL: process.env.S3_PUBLIC_URL ?? '',
  S3_BUFFER_PROFILE: process.env.S3_BUFFER_PROFILE ?? '',
});
