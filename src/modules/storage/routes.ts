import type { FastifyPluginAsync } from 'fastify';
import { requireAuth } from '../../plugins/auth.js';
import {
  createStorageBodySchema,
  productIdParamsSchema,
  updateStorageBodySchema,
} from './schema.js';
import type {
  CreateStorageBody,
  ProductIdParams,
  UpdateStorageBody,
} from './schema.js';
import {
  createStorageService,
  deleteStorageService,
  getStorageService,
  updateStorageService,
} from './service.js';

// Routes here are registered under /api/storage by src/app.ts.
export const storageRoutes: FastifyPluginAsync = async (app) => {
  // Public: get the storage specs linked to a product.
  app.get(
    '/:productId',
    { schema: { params: productIdParamsSchema } },
    async (request) => {
      return getStorageService((request.params as ProductIdParams).productId);
    },
  );

  // Protected: create storage specs for a product (201 Created).
  app.post(
    '/',
    { schema: { body: createStorageBodySchema }, preHandler: requireAuth },
    async (request, reply) => {
      const storage = await createStorageService(request.body as CreateStorageBody);
      return reply.code(201).send(storage);
    },
  );

  // Protected: update the storage specs linked to a product.
  app.put(
    '/:productId',
    {
      schema: { params: productIdParamsSchema, body: updateStorageBodySchema },
      preHandler: requireAuth,
    },
    async (request) => {
      return updateStorageService(
        (request.params as ProductIdParams).productId,
        request.body as UpdateStorageBody,
      );
    },
  );

  // Protected: delete the storage specs linked to a product.
  app.delete(
    '/:productId',
    { schema: { params: productIdParamsSchema }, preHandler: requireAuth },
    async (request) => {
      return deleteStorageService((request.params as ProductIdParams).productId);
    },
  );
};
