import type { FastifyPluginAsync } from 'fastify';
import { requireAuth } from '../../plugins/auth.js';
import {
  createRamBodySchema,
  productIdParamsSchema,
  updateRamBodySchema,
} from './schema.js';
import type {
  CreateRamBody,
  ProductIdParams,
  UpdateRamBody,
} from './schema.js';
import {
  createRamService,
  deleteRamService,
  getRamService,
  updateRamService,
} from './service.js';

// Routes here are registered under /api/ram by src/app.ts.
export const ramRoutes: FastifyPluginAsync = async (app) => {
  // Public: get the RAM specs linked to a product.
  app.get(
    '/:productId',
    { schema: { params: productIdParamsSchema } },
    async (request) => {
      return getRamService((request.params as ProductIdParams).productId);
    },
  );

  // Protected: create RAM specs for a product (201 Created).
  app.post(
    '/',
    { schema: { body: createRamBodySchema }, preHandler: requireAuth },
    async (request, reply) => {
      const ram = await createRamService(request.body as CreateRamBody);
      return reply.code(201).send(ram);
    },
  );

  // Protected: update the RAM specs linked to a product.
  app.put(
    '/:productId',
    {
      schema: { params: productIdParamsSchema, body: updateRamBodySchema },
      preHandler: requireAuth,
    },
    async (request) => {
      return updateRamService(
        (request.params as ProductIdParams).productId,
        request.body as UpdateRamBody,
      );
    },
  );

  // Protected: delete the RAM specs linked to a product.
  app.delete(
    '/:productId',
    { schema: { params: productIdParamsSchema }, preHandler: requireAuth },
    async (request) => {
      return deleteRamService((request.params as ProductIdParams).productId);
    },
  );
};
