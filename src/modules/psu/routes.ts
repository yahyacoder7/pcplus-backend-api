import type { FastifyPluginAsync } from 'fastify';
import { requireAuth } from '../../plugins/auth.js';
import {
  createPsuBodySchema,
  productIdParamsSchema,
  updatePsuBodySchema,
} from './schema.js';
import type {
  CreatePsuBody,
  ProductIdParams,
  UpdatePsuBody,
} from './schema.js';
import {
  createPsuService,
  deletePsuService,
  getPsuService,
  updatePsuService,
} from './service.js';

// Routes here are registered under /api/psu by src/app.ts.
export const psuRoutes: FastifyPluginAsync = async (app) => {
  // Public: get the PSU specs linked to a product.
  app.get(
    '/:productId',
    { schema: { params: productIdParamsSchema } },
    async (request) => {
      return getPsuService((request.params as ProductIdParams).productId);
    },
  );

  // Protected: create PSU specs for a product (201 Created).
  app.post(
    '/',
    { schema: { body: createPsuBodySchema }, preHandler: requireAuth },
    async (request, reply) => {
      const psu = await createPsuService(request.body as CreatePsuBody);
      return reply.code(201).send(psu);
    },
  );

  // Protected: update the PSU specs linked to a product.
  app.put(
    '/:productId',
    {
      schema: { params: productIdParamsSchema, body: updatePsuBodySchema },
      preHandler: requireAuth,
    },
    async (request) => {
      return updatePsuService(
        (request.params as ProductIdParams).productId,
        request.body as UpdatePsuBody,
      );
    },
  );

  // Protected: delete the PSU specs linked to a product.
  app.delete(
    '/:productId',
    { schema: { params: productIdParamsSchema }, preHandler: requireAuth },
    async (request) => {
      return deletePsuService((request.params as ProductIdParams).productId);
    },
  );
};
