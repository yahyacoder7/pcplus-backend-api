import type { FastifyPluginAsync } from 'fastify';
import { requireAuth } from '../../plugins/auth.js';
import {
  createMonitorBodySchema,
  productIdParamsSchema,
  updateMonitorBodySchema,
} from './schema.js';
import type {
  CreateMonitorBody,
  ProductIdParams,
  UpdateMonitorBody,
} from './schema.js';
import {
  createMonitorService,
  deleteMonitorService,
  getMonitorService,
  updateMonitorService,
} from './service.js';

// Routes here are registered under /api/monitor by src/app.ts.
export const monitorRoutes: FastifyPluginAsync = async (app) => {
  // Public: get the monitor specs linked to a product.
  app.get(
    '/:productId',
    { schema: { params: productIdParamsSchema } },
    async (request) => {
      return getMonitorService((request.params as ProductIdParams).productId);
    },
  );

  // Protected: create monitor specs for a product (201 Created).
  app.post(
    '/',
    { schema: { body: createMonitorBodySchema }, preHandler: requireAuth },
    async (request, reply) => {
      const monitor = await createMonitorService(
        request.body as CreateMonitorBody,
      );
      return reply.code(201).send(monitor);
    },
  );

  // Protected: update the monitor specs linked to a product.
  app.put(
    '/:productId',
    {
      schema: { params: productIdParamsSchema, body: updateMonitorBodySchema },
      preHandler: requireAuth,
    },
    async (request) => {
      return updateMonitorService(
        (request.params as ProductIdParams).productId,
        request.body as UpdateMonitorBody,
      );
    },
  );

  // Protected: delete the monitor specs linked to a product.
  app.delete(
    '/:productId',
    { schema: { params: productIdParamsSchema }, preHandler: requireAuth },
    async (request) => {
      return deleteMonitorService((request.params as ProductIdParams).productId);
    },
  );
};
