import type { FastifyPluginAsync } from 'fastify';
import { requireAuth } from '../../plugins/auth.js';
import { bearerAuth } from '../../plugins/swagger.js';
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
    {
      schema: {
        tags: ['Specs'],
        summary: 'Get accessory specs by product ID',
        description:
          'Returns the accessory specification document linked to a product. Public endpoint; returns 404 when no accessory specs exist for the product.',
        params: productIdParamsSchema,
      },
    },
    async (request) => {
      return getAccessoryService((request.params as ProductIdParams).productId);
    },
  );

  // Protected: create accessory specs for a product (201 Created).
  app.post(
    '/',
    {
      schema: {
        tags: ['Specs'],
        summary: 'Create accessory specs',
        description:
          'Creates accessory specifications for a product. Requires a Bearer JWT. Returns 201 on success; may fail with 400 if specs already exist for the product.',
        security: bearerAuth,
        body: createAccessoryBodySchema,
      },
      preHandler: requireAuth,
    },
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
      schema: {
        tags: ['Specs'],
        summary: 'Update accessory specs',
        description:
          'Updates accessory specifications for a product. Requires a Bearer JWT. Returns 404 if the accessory specs for the product do not exist.',
        security: bearerAuth,
        params: productIdParamsSchema,
        body: updateAccessoryBodySchema,
      },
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
    {
      schema: {
        tags: ['Specs'],
        summary: 'Delete accessory specs',
        description:
          'Deletes accessory specifications for a product. Requires a Bearer JWT. Returns 404 if the accessory specs for the product do not exist.',
        security: bearerAuth,
        params: productIdParamsSchema,
      },
      preHandler: requireAuth,
    },
    async (request) => {
      return deleteAccessoryService((request.params as ProductIdParams).productId);
    },
  );
};
