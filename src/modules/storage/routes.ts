import type { FastifyPluginAsync } from 'fastify';
import { requireAuth } from '../../plugins/auth.js';
import { bearerAuth } from '../../plugins/swagger.js';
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
    {
      schema: {
        tags: ['Specs'],
        summary: 'Get storage specs by product ID',
        description:
          'Returns the storage specification document linked to a product. Public endpoint; returns 404 when no storage specs exist for the product.',
        params: productIdParamsSchema,
      },
    },
    async (request) => {
      return getStorageService((request.params as ProductIdParams).productId);
    },
  );

  // Protected: create storage specs for a product (201 Created).
  app.post(
    '/',
    {
      schema: {
        tags: ['Specs'],
        summary: 'Create storage specs',
        description:
          'Creates storage specifications for a product. Requires a Bearer JWT. Returns 201 on success; may fail with 400 if specs already exist for the product.',
        security: bearerAuth,
        body: createStorageBodySchema,
      },
      preHandler: requireAuth,
    },
    async (request, reply) => {
      const storage = await createStorageService(request.body as CreateStorageBody);
      return reply.code(201).send(storage);
    },
  );

  // Protected: update the storage specs linked to a product.
  app.put(
    '/:productId',
    {
      schema: {
        tags: ['Specs'],
        summary: 'Update storage specs',
        description:
          'Updates storage specifications for a product. Requires a Bearer JWT. Returns 404 if the storage specs for the product do not exist.',
        security: bearerAuth,
        params: productIdParamsSchema,
        body: updateStorageBodySchema,
      },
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
    {
      schema: {
        tags: ['Specs'],
        summary: 'Delete storage specs',
        description:
          'Deletes storage specifications for a product. Requires a Bearer JWT. Returns 404 if the storage specs for the product do not exist.',
        security: bearerAuth,
        params: productIdParamsSchema,
      },
      preHandler: requireAuth,
    },
    async (request) => {
      return deleteStorageService((request.params as ProductIdParams).productId);
    },
  );
};
