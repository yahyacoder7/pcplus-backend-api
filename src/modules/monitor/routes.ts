import type { FastifyPluginAsync } from 'fastify';
import { requireAuth } from '../../plugins/auth.js';
import { bearerAuth } from '../../plugins/swagger.js';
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
    {
      schema: {
        tags: ['Specs'],
        summary: 'Get monitor specs by product ID',
        description:
          'Returns the monitor specification document linked to a product. Public endpoint; returns 404 when no monitor specs exist for the product.',
        params: productIdParamsSchema,
      },
    },
    async (request) => {
      return getMonitorService((request.params as ProductIdParams).productId);
    },
  );

  // Protected: create monitor specs for a product (201 Created).
  app.post(
    '/',
    {
      schema: {
        tags: ['Specs'],
        summary: 'Create monitor specs',
        description:
          'Creates monitor specifications for a product. Requires a Bearer JWT. Returns 201 on success; may fail with 400 if specs already exist for the product.',
        security: bearerAuth,
        body: createMonitorBodySchema,
      },
      preHandler: requireAuth,
    },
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
      schema: {
        tags: ['Specs'],
        summary: 'Update monitor specs',
        description:
          'Updates monitor specifications for a product. Requires a Bearer JWT. Returns 404 if the monitor specs for the product do not exist.',
        security: bearerAuth,
        params: productIdParamsSchema,
        body: updateMonitorBodySchema,
      },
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
    {
      schema: {
        tags: ['Specs'],
        summary: 'Delete monitor specs',
        description:
          'Deletes monitor specifications for a product. Requires a Bearer JWT. Returns 404 if the monitor specs for the product do not exist.',
        security: bearerAuth,
        params: productIdParamsSchema,
      },
      preHandler: requireAuth,
    },
    async (request) => {
      return deleteMonitorService((request.params as ProductIdParams).productId);
    },
  );
};
