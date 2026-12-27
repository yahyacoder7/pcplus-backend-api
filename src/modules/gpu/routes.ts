import type { FastifyPluginAsync } from 'fastify';
import { requireAuth } from '../../plugins/auth.js';
import {
  createGpuBodySchema,
  productIdParamsSchema,
  updateGpuBodySchema,
} from './schema.js';
import type {
  CreateGpuBody,
  ProductIdParams,
  UpdateGpuBody,
} from './schema.js';
import {
  createGpuService,
  deleteGpuService,
  getGpuService,
  updateGpuService,
} from './service.js';

// Routes here are registered under /api/gpu by src/app.ts.
export const gpuRoutes: FastifyPluginAsync = async (app) => {
  // Public: get the GPU specs linked to a product.
  app.get(
    '/:productId',
    { schema: { params: productIdParamsSchema } },
    async (request) => {
      return getGpuService((request.params as ProductIdParams).productId);
    },
  );

  // Protected: create GPU specs for a product (201 Created).
  app.post(
    '/',
    { schema: { body: createGpuBodySchema }, preHandler: requireAuth },
    async (request, reply) => {
      const gpu = await createGpuService(request.body as CreateGpuBody);
      return reply.code(201).send(gpu);
    },
  );

  // Protected: update the GPU specs linked to a product.
  app.put(
    '/:productId',
    {
      schema: { params: productIdParamsSchema, body: updateGpuBodySchema },
      preHandler: requireAuth,
    },
    async (request) => {
      return updateGpuService(
        (request.params as ProductIdParams).productId,
        request.body as UpdateGpuBody,
      );
    },
  );

  // Protected: delete the GPU specs linked to a product.
  app.delete(
    '/:productId',
    { schema: { params: productIdParamsSchema }, preHandler: requireAuth },
    async (request) => {
      return deleteGpuService((request.params as ProductIdParams).productId);
    },
  );
};
