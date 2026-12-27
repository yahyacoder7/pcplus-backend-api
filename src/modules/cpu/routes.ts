import type { FastifyPluginAsync } from 'fastify';
import { requireAuth } from '../../plugins/auth.js';
import {
  createCpuBodySchema,
  productIdParamsSchema,
  updateCpuBodySchema,
} from './schema.js';
import type {
  CreateCpuBody,
  ProductIdParams,
  UpdateCpuBody,
} from './schema.js';
import {
  createCpuService,
  deleteCpuService,
  getCpuService,
  updateCpuService,
} from './service.js';

// Routes here are registered under /api/cpu by src/app.ts.
export const cpuRoutes: FastifyPluginAsync = async (app) => {
  // Public: get the CPU specs linked to a product.
  app.get(
    '/:productId',
    { schema: { params: productIdParamsSchema } },
    async (request) => {
      return getCpuService((request.params as ProductIdParams).productId);
    },
  );

  // Protected: create CPU specs for a product (201 Created).
  app.post(
    '/',
    { schema: { body: createCpuBodySchema }, preHandler: requireAuth },
    async (request, reply) => {
      const cpu = await createCpuService(request.body as CreateCpuBody);
      return reply.code(201).send(cpu);
    },
  );

  // Protected: update the CPU specs linked to a product.
  app.put(
    '/:productId',
    {
      schema: { params: productIdParamsSchema, body: updateCpuBodySchema },
      preHandler: requireAuth,
    },
    async (request) => {
      return updateCpuService(
        (request.params as ProductIdParams).productId,
        request.body as UpdateCpuBody,
      );
    },
  );

  // Protected: delete the CPU specs linked to a product.
  app.delete(
    '/:productId',
    { schema: { params: productIdParamsSchema }, preHandler: requireAuth },
    async (request) => {
      return deleteCpuService((request.params as ProductIdParams).productId);
    },
  );
};
