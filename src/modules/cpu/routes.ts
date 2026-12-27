import type { FastifyPluginAsync } from 'fastify';
import { requireAuth } from '../../plugins/auth.js';
import { bearerAuth } from '../../plugins/swagger.js';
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
    {
      schema: {
        tags: ['Specs'],
        summary: 'Get CPU specs by product ID',
        description:
          'Returns the CPU specification document linked to a product. Public endpoint; returns 404 when no CPU specs exist for the product.',
        params: productIdParamsSchema,
      },
    },
    async (request) => {
      return getCpuService((request.params as ProductIdParams).productId);
    },
  );

  // Protected: create CPU specs for a product (201 Created).
  app.post(
    '/',
    {
      schema: {
        tags: ['Specs'],
        summary: 'Create CPU specs',
        description:
          'Creates CPU specifications for a product. Requires a Bearer JWT. Returns 201 on success; may fail with 400 if specs already exist for the product.',
        security: bearerAuth,
        body: createCpuBodySchema,
      },
      preHandler: requireAuth,
    },
    async (request, reply) => {
      const cpu = await createCpuService(request.body as CreateCpuBody);
      return reply.code(201).send(cpu);
    },
  );

  // Protected: update the CPU specs linked to a product.
  app.put(
    '/:productId',
    {
      schema: {
        tags: ['Specs'],
        summary: 'Update CPU specs',
        description:
          'Updates CPU specifications for a product. Requires a Bearer JWT. Returns 404 if the CPU specs for the product do not exist.',
        security: bearerAuth,
        params: productIdParamsSchema,
        body: updateCpuBodySchema,
      },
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
    {
      schema: {
        tags: ['Specs'],
        summary: 'Delete CPU specs',
        description:
          'Deletes CPU specifications for a product. Requires a Bearer JWT. Returns 404 if the CPU specs for the product do not exist.',
        security: bearerAuth,
        params: productIdParamsSchema,
      },
      preHandler: requireAuth,
    },
    async (request) => {
      return deleteCpuService((request.params as ProductIdParams).productId);
    },
  );
};
