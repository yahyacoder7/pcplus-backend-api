import type { FastifyPluginAsync } from 'fastify';
import { requireAuth } from '../../plugins/auth.js';
import {
  createMotherboardBodySchema,
  productIdParamsSchema,
  updateMotherboardBodySchema,
} from './schema.js';
import type {
  CreateMotherboardBody,
  ProductIdParams,
  UpdateMotherboardBody,
} from './schema.js';
import {
  createMotherboardService,
  deleteMotherboardService,
  getMotherboardService,
  updateMotherboardService,
} from './service.js';

// Routes here are registered under /api/motherboard by src/app.ts.
export const motherboardRoutes: FastifyPluginAsync = async (app) => {
  // Public: get the motherboard specs linked to a product.
  app.get(
    '/:productId',
    { schema: { params: productIdParamsSchema } },
    async (request) => {
      return getMotherboardService((request.params as ProductIdParams).productId);
    },
  );

  // Protected: create motherboard specs for a product (201 Created).
  app.post(
    '/',
    { schema: { body: createMotherboardBodySchema }, preHandler: requireAuth },
    async (request, reply) => {
      const motherboard = await createMotherboardService(
        request.body as CreateMotherboardBody,
      );
      return reply.code(201).send(motherboard);
    },
  );

  // Protected: update the motherboard specs linked to a product.
  app.put(
    '/:productId',
    {
      schema: { params: productIdParamsSchema, body: updateMotherboardBodySchema },
      preHandler: requireAuth,
    },
    async (request) => {
      return updateMotherboardService(
        (request.params as ProductIdParams).productId,
        request.body as UpdateMotherboardBody,
      );
    },
  );

  // Protected: delete the motherboard specs linked to a product.
  app.delete(
    '/:productId',
    { schema: { params: productIdParamsSchema }, preHandler: requireAuth },
    async (request) => {
      return deleteMotherboardService((request.params as ProductIdParams).productId);
    },
  );
};
