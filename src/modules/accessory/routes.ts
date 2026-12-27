import type { FastifyPluginAsync } from 'fastify';
import { requireAuth } from '../../plugins/auth.js';
import {
  createAccessoryBodySchema,
  productIdParamsSchema,
  updateAccessoryBodySchema,
} from './schema.js';
import type {
  CreateAccessoryBody,
  ProductIdParams,
  UpdateAccessoryBody,
} from './schema.js';
import {
  createAccessoryService,
  deleteAccessoryService,
  getAccessoryService,
  updateAccessoryService,
} from './service.js';

// Routes here are registered under /api/accessory by src/app.ts.
export const accessoryRoutes: FastifyPluginAsync = async (app) => {
  // Public: get the accessory specs linked to a product.
  app.get(
    '/:productId',
    { schema: { params: productIdParamsSchema } },
    async (request) => {
      return getAccessoryService((request.params as ProductIdParams).productId);
    },
  );

  // Protected: create accessory specs for a product (201 Created).
  app.post(
    '/',
    { schema: { body: createAccessoryBodySchema }, preHandler: requireAuth },
    async (request, reply) => {
      const accessory = await createAccessoryService(
        request.body as CreateAccessoryBody,
      );
      return reply.code(201).send(accessory);
    },
  );

  // Protected: update the accessory specs linked to a product.
  app.put(
    '/:productId',
    {
      schema: { params: productIdParamsSchema, body: updateAccessoryBodySchema },
      preHandler: requireAuth,
    },
    async (request) => {
      return updateAccessoryService(
        (request.params as ProductIdParams).productId,
        request.body as UpdateAccessoryBody,
      );
    },
  );

  // Protected: delete the accessory specs linked to a product.
  app.delete(
    '/:productId',
    { schema: { params: productIdParamsSchema }, preHandler: requireAuth },
    async (request) => {
      return deleteAccessoryService((request.params as ProductIdParams).productId);
    },
  );
};
