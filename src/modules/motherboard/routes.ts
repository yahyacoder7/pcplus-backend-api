import type { FastifyPluginAsync } from 'fastify';
import { requireAuth } from '../../plugins/auth.js';
import { bearerAuth } from '../../plugins/swagger.js';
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
    {
      schema: {
        tags: ['Specs'],
        summary: 'Get motherboard specs by product ID',
        description:
          'Returns the motherboard specification document linked to a product. Public endpoint; returns 404 when no motherboard specs exist for the product.',
        params: productIdParamsSchema,
      },
    },
    async (request) => {
      return getMotherboardService((request.params as ProductIdParams).productId);
    },
  );

  // Protected: create motherboard specs for a product (201 Created).
  app.post(
    '/',
    {
      schema: {
        tags: ['Specs'],
        summary: 'Create motherboard specs',
        description:
          'Creates motherboard specifications for a product. Requires a Bearer JWT. Returns 201 on success; may fail with 400 if specs already exist for the product.',
        security: bearerAuth,
        body: createMotherboardBodySchema,
      },
      preHandler: requireAuth,
    },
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
      schema: {
        tags: ['Specs'],
        summary: 'Update motherboard specs',
        description:
          'Updates motherboard specifications for a product. Requires a Bearer JWT. Returns 404 if the motherboard specs for the product do not exist.',
        security: bearerAuth,
        params: productIdParamsSchema,
        body: updateMotherboardBodySchema,
      },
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
    {
      schema: {
        tags: ['Specs'],
        summary: 'Delete motherboard specs',
        description:
          'Deletes motherboard specifications for a product. Requires a Bearer JWT. Returns 404 if the motherboard specs for the product do not exist.',
        security: bearerAuth,
        params: productIdParamsSchema,
      },
      preHandler: requireAuth,
    },
    async (request) => {
      return deleteMotherboardService((request.params as ProductIdParams).productId);
    },
  );
};
