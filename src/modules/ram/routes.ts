import type { FastifyPluginAsync } from 'fastify';
import { requireAuth } from '../../plugins/auth.js';
import { bearerAuth } from '../../plugins/swagger.js';
import {
  createRamBodySchema,
  productIdParamsSchema,
  updateRamBodySchema,
} from './schema.js';
import type {
  CreateRamBody,
  ProductIdParams,
  UpdateRamBody,
} from './schema.js';
import {
  createRamService,
  deleteRamService,
  getRamService,
  updateRamService,
} from './service.js';

// Routes here are registered under /api/ram by src/app.ts.
export const ramRoutes: FastifyPluginAsync = async (app) => {
  // Public: get the RAM specs linked to a product.
  app.get(
    '/:productId',
    {
      schema: {
        tags: ['Specs'],
        summary: 'Get RAM specs by product ID',
        description:
          'Returns the RAM specification document linked to a product. Public endpoint; returns 404 when no RAM specs exist for the product.',
        params: productIdParamsSchema,
      },
    },
    async (request) => {
      return getRamService((request.params as ProductIdParams).productId);
    },
  );

  // Protected: create RAM specs for a product (201 Created).
  app.post(
    '/',
    {
      schema: {
        tags: ['Specs'],
        summary: 'Create RAM specs',
        description:
          'Creates RAM specifications for a product. Requires a Bearer JWT. Returns 201 on success; may fail with 400 if specs already exist for the product.',
        security: bearerAuth,
        body: createRamBodySchema,
      },
      preHandler: requireAuth,
    },
    async (request, reply) => {
      const ram = await createRamService(request.body as CreateRamBody);
      return reply.code(201).send(ram);
    },
  );

  // Protected: update the RAM specs linked to a product.
  app.put(
    '/:productId',
    {
      schema: {
        tags: ['Specs'],
        summary: 'Update RAM specs',
        description:
          'Updates RAM specifications for a product. Requires a Bearer JWT. Returns 404 if the RAM specs for the product do not exist.',
        security: bearerAuth,
        params: productIdParamsSchema,
        body: updateRamBodySchema,
      },
      preHandler: requireAuth,
    },
    async (request) => {
      return updateRamService(
        (request.params as ProductIdParams).productId,
        request.body as UpdateRamBody,
      );
    },
  );

  // Protected: delete the RAM specs linked to a product.
  app.delete(
    '/:productId',
    {
      schema: {
        tags: ['Specs'],
        summary: 'Delete RAM specs',
        description:
          'Deletes RAM specifications for a product. Requires a Bearer JWT. Returns 404 if the RAM specs for the product do not exist.',
        security: bearerAuth,
        params: productIdParamsSchema,
      },
      preHandler: requireAuth,
    },
    async (request) => {
      return deleteRamService((request.params as ProductIdParams).productId);
    },
  );
};
