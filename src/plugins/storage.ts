import fp from 'fastify-plugin';
import {
  CreateBucketCommand,
  HeadBucketCommand,
  PutBucketPolicyCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import { env } from '../config/index.js';

declare module 'fastify' {
  interface FastifyInstance {
    s3: S3Client;
  }
}

function isMissingBucketError(error: unknown): boolean {
  if (typeof error !== 'object' || error === null) {
    return false;
  }

  const candidate = error as {
    name?: unknown;
    $metadata?: { httpStatusCode?: unknown };
  };

  return (
    candidate.$metadata?.httpStatusCode === 404 ||
    candidate.name === 'NoSuchBucket' ||
    candidate.name === 'NotFound'
  );
}

export const storagePlugin = fp(async (app) => {
  const s3 = new S3Client({
    endpoint: env.S3_ENDPOINT,
    region: env.S3_REGION,
    forcePathStyle: env.S3_FORCE_PATH_STYLE,
    credentials: {
      accessKeyId: env.S3_ACCESS_KEY,
      secretAccessKey: env.S3_SECRET_KEY,
    },
  });

  try {
    try {
      await s3.send(new HeadBucketCommand({ Bucket: env.S3_BUCKET }));
      app.log.info({ bucket: env.S3_BUCKET }, 'S3 bucket ready');
    } catch (error) {
      if (!isMissingBucketError(error)) {
        throw error;
      }

      app.log.info({ bucket: env.S3_BUCKET }, 'S3 bucket missing, creating');
      await s3.send(new CreateBucketCommand({ Bucket: env.S3_BUCKET }));
      app.log.info({ bucket: env.S3_BUCKET }, 'S3 bucket created');
    }

    // Allow anonymous GET so image URLs stored in MongoDB render in the browser.
    const readPolicy = {
      Version: '2012-10-17',
      Statement: [
        {
          Sid: 'PublicReadObjects',
          Effect: 'Allow',
          Principal: '*',
          Action: ['s3:GetObject'],
          Resource: [`arn:aws:s3:::${env.S3_BUCKET}/*`],
        },
      ],
    };
    await s3.send(
      new PutBucketPolicyCommand({
        Bucket: env.S3_BUCKET,
        Policy: JSON.stringify(readPolicy),
      }),
    );
    app.log.info({ bucket: env.S3_BUCKET }, 'S3 public read policy ready');
  } catch (error) {
    s3.destroy();
    app.log.error(error, 'S3 initialization failed');
    throw error;
  }

  app.decorate('s3', s3);

  app.addHook('onClose', async () => {
    s3.destroy();
    app.log.info('S3 client destroyed');
  });
});

export default storagePlugin;
