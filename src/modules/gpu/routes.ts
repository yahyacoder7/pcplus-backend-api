import type { FastifyPluginAsync } from 'fastify';
import { requireAuth } from '../../plugins/auth.js';
import { bearerAuth } from '../../plugins/swagger.js';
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
    {
      schema: {
        tags: ['Specs'],
        summary: 'Get GPU specs by product ID',
        description:
          'Returns the GPU specification document linked to a product. Public endpoint; returns 404 when no GPU specs exist for the product.',
        params: productIdParamsSchema,
      },
    },
    async (request) => {
      return getGpuService((request.params as ProductIdParams).productId);
    },
  );

  // Protected: create GPU specs for a product (201 Created).
  app.post(
    '/',
    {
      schema: {
        tags: ['Specs'],
        summary: 'Create GPU specs',
        description:
          'Creates GPU specifications for a product. Requires a Bearer JWT. Returns 201 on success; may fail with 400 if specs already exist for the product.',
        security: bearerAuth,
        body: createGpuBodySchema,
      },
      preHandler: requireAuth,
    },
    async (request, reply) => {
      const gpu = await createGpuService(request.body as CreateGpuBody);
      return reply.code(201).send(gpu);
    },
  );

  // Protected: update the GPU specs linked to a product.
  app.put(
    '/:productId',
    {
      schema: {
        tags: ['Specs'],
        summary: 'Update GPU specs',
        description:
          'Updates GPU specifications for a product. Requires a Bearer JWT. Returns 404 if the GPU specs for the product do not exist.',
        security: bearerAuth,
        params: productIdParamsSchema,
        body: updateGpuBodySchema,
      },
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
    {
      schema: {
        tags: ['Specs'],
        summary: 'Delete GPU specs',
        description:
          'Deletes GPU specifications for a product. Requires a Bearer JWT. Returns 404 if the GPU specs for the product do not exist.',
        security: bearerAuth,
        params: productIdParamsSchema,
      },
      preHandler: requireAuth,
    },
    async (request) => {
      return deleteGpuService((request.params as ProductIdParams).productId);
    },
  );
};
