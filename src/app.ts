import Fastify, { type FastifyError, type FastifyInstance } from 'fastify';
import cors from '@fastify/cors';
import multipart from '@fastify/multipart';
import { HeadBucketCommand } from '@aws-sdk/client-s3';
import type { Mongoose } from 'mongoose';
import { env } from './config/index.js';
import { dbPlugin } from './plugins/db.js';
import { storagePlugin } from './plugins/storage.js';
import { authPlugin } from './plugins/auth.js';
import { swaggerPlugin } from './plugins/swagger.js';
import usersModule from './modules/users/index.js';
import productsModule from './modules/products/index.js';
import cpuModule from './modules/cpu/index.js';
import gpuModule from './modules/gpu/index.js';
import motherboardModule from './modules/motherboard/index.js';
import ramModule from './modules/ram/index.js';
import storageModule from './modules/storage/index.js';
import psuModule from './modules/psu/index.js';
import monitorModule from './modules/monitor/index.js';
import caseModule from './modules/case/index.js';
import accessoryModule from './modules/accessory/index.js';
import cartModule from './modules/cart/index.js';
import favoritesModule from './modules/favorites/index.js';
import reviewsModule from './modules/reviews/index.js';
import userproductsModule from './modules/userproducts/index.js';

type HealthStatus = 'up' | 'down';

interface HealthCheck {
  status: HealthStatus;
  error?: string;
}

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

async function checkMongo(mongoose: Mongoose): Promise<HealthCheck> {
  try {
    const db = mongoose.connection.db;
    if (!db) {
      return { status: 'down', error: 'MongoDB connection not initialized' };
    }
    await db.admin().ping();
    return { status: 'up' };
  } catch (error) {
    return { status: 'down', error: getErrorMessage(error) };
  }
}

async function checkRustFs(
  s3: FastifyInstance['s3'],
): Promise<HealthCheck> {
  try {
    await s3.send(new HeadBucketCommand({ Bucket: env.S3_BUCKET }));
    return { status: 'up' };
  } catch (error) {
    return { status: 'down', error: getErrorMessage(error) };
  }
}

export async function buildApp(): Promise<FastifyInstance> {
  const app = Fastify({ logger: true });

  // Allow the frontend dev origins configured in CLIENT_ORIGIN (comma-separated).
  // `*` or an empty value reflects any origin, which is handy for local testing.
  const allowedOrigins = env.CLIENT_ORIGIN.split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

  await app.register(cors, {
    origin:
      allowedOrigins.length === 0 || allowedOrigins.includes('*')
        ? true
        : allowedOrigins,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  });

  await app.register(multipart, {
    limits: { fileSize: 10 * 1024 * 1024 },
  });

  // Register OpenAPI/Swagger before domain routes so they are all collected.
  await app.register(swaggerPlugin);
  app.get('/api/docs-json', async () => app.swagger());

  await app.register(dbPlugin);
  await app.register(storagePlugin);
  await app.register(authPlugin);
  // Domain modules handle their own public/protected routes (via preHandler hooks).
  await app.register(usersModule, { prefix: '/api/users' });
  await app.register(productsModule, { prefix: '/api/products' });
  await app.register(cpuModule, { prefix: '/api/cpu' });
  await app.register(gpuModule, { prefix: '/api/gpu' });
  await app.register(motherboardModule, { prefix: '/api/motherboard' });
  await app.register(ramModule, { prefix: '/api/ram' });
  await app.register(storageModule, { prefix: '/api/storage' });
  await app.register(psuModule, { prefix: '/api/psu' });
  await app.register(monitorModule, { prefix: '/api/monitor' });
  await app.register(caseModule, { prefix: '/api/case' });
  await app.register(accessoryModule, { prefix: '/api/accessory' });
  await app.register(cartModule, { prefix: '/api/cart' });
  await app.register(favoritesModule, { prefix: '/api/favorites' });
  await app.register(reviewsModule, { prefix: '/api/reviews' });
  await app.register(userproductsModule, { prefix: '/api/userproducts' });

  app.setErrorHandler((error: FastifyError, request, reply) => {
    request.log.error(error);

    if (error.validation || error.statusCode === 400) {
      return reply.status(400).send({
        statusCode: 400,
        error: 'Bad Request',
        message: error.message,
        ...(error.validation ? { details: error.validation } : {}),
      });
    }

    if (error.statusCode && error.statusCode >= 400 && error.statusCode < 500) {
      return reply.status(error.statusCode).send({
        statusCode: error.statusCode,
        error: 'Bad Request',
        message: error.message,
      });
    }

    return reply.status(500).send({
      statusCode: 500,
      error: 'Internal Server Error',
      message: 'Internal server error',
    });
  });

  app.get('/health', async (_request, reply) => {
    const mongo = await checkMongo(app.mongoose);
    const rustfs = await checkRustFs(app.s3);
    const details = {
      mongo: mongo.status,
      rustfs: rustfs.status,
    };

    if (mongo.status === 'up' && rustfs.status === 'up') {
      return reply.status(200).send({ status: 'ok', ...details });
    }

    const errors: Record<string, string> = {};
    if (mongo.error) {
      errors.mongo = mongo.error;
    }
    if (rustfs.error) {
      errors.rustfs = rustfs.error;
    }

    return reply.status(503).send({ status: 'degraded', ...details, errors });
  });

  return app;
}
