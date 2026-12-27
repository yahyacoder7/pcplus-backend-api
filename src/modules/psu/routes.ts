import type { FastifyPluginAsync } from 'fastify';
import { requireAuth } from '../../plugins/auth.js';
import { bearerAuth } from '../../plugins/swagger.js';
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
    {
      schema: {
        tags: ['Specs'],
        summary: 'Get PSU specs by product ID',
        description:
          'Returns the PSU specification document linked to a product. Public endpoint; returns 404 when no PSU specs exist for the product.',
        params: productIdParamsSchema,
      },
    },
    async (request) => {
      return getPsuService((request.params as ProductIdParams).productId);
    },
  );

  // Protected: create PSU specs for a product (201 Created).
  app.post(
    '/',
    {
      schema: {
        tags: ['Specs'],
        summary: 'Create PSU specs',
        description:
          'Creates PSU specifications for a product. Requires a Bearer JWT. Returns 201 on success; may fail with 400 if specs already exist for the product.',
        security: bearerAuth,
        body: createPsuBodySchema,
      },
      preHandler: requireAuth,
    },
    async (request, reply) => {
      const psu = await createPsuService(request.body as CreatePsuBody);
      return reply.code(201).send(psu);
    },
  );

  // Protected: update the PSU specs linked to a product.
  app.put(
    '/:productId',
    {
      schema: {
        tags: ['Specs'],
        summary: 'Update PSU specs',
        description:
          'Updates PSU specifications for a product. Requires a Bearer JWT. Returns 404 if the PSU specs for the product do not exist.',
        security: bearerAuth,
        params: productIdParamsSchema,
        body: updatePsuBodySchema,
      },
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
    {
      schema: {
        tags: ['Specs'],
        summary: 'Delete PSU specs',
        description:
          'Deletes PSU specifications for a product. Requires a Bearer JWT. Returns 404 if the PSU specs for the product do not exist.',
        security: bearerAuth,
        params: productIdParamsSchema,
      },
      preHandler: requireAuth,
    },
    async (request) => {
      return deletePsuService((request.params as ProductIdParams).productId);
    },
  );
};
