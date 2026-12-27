import type { FastifyPluginAsync } from 'fastify';
import { requireAuth } from '../../plugins/auth.js';
import { bearerAuth } from '../../plugins/swagger.js';
import {
  createCaseBodySchema,
  productIdParamsSchema,
  updateCaseBodySchema,
} from './schema.js';
import type {
  CreateCaseBody,
  ProductIdParams,
  UpdateCaseBody,
} from './schema.js';
import {
  createCaseService,
  deleteCaseService,
  getCaseService,
  updateCaseService,
} from './service.js';

// Routes here are registered under /api/case by src/app.ts.
export const caseRoutes: FastifyPluginAsync = async (app) => {
  // Public: get the case specs linked to a product.
  app.get(
    '/:productId',
    {
      schema: {
        tags: ['Specs'],
        summary: 'Get case specs by product ID',
        description:
          'Returns the PC case specification document linked to a product. Public endpoint; returns 404 when no case specs exist for the product.',
        params: productIdParamsSchema,
      },
    },
    async (request) => {
      return getCaseService((request.params as ProductIdParams).productId);
    },
  );

  // Protected: create case specs for a product (201 Created).
  app.post(
    '/',
    {
      schema: {
        tags: ['Specs'],
        summary: 'Create case specs',
        description:
          'Creates PC case specifications for a product. Requires a Bearer JWT. Returns 201 on success; may fail with 400 if specs already exist for the product.',
        security: bearerAuth,
        body: createCaseBodySchema,
      },
      preHandler: requireAuth,
    },
    async (request, reply) => {
      const pcCase = await createCaseService(request.body as CreateCaseBody);
      return reply.code(201).send(pcCase);
    },
  );

  // Protected: update the case specs linked to a product.
  app.put(
    '/:productId',
    {
      schema: {
        tags: ['Specs'],
        summary: 'Update case specs',
        description:
          'Updates PC case specifications for a product. Requires a Bearer JWT. Returns 404 if the case specs for the product do not exist.',
        security: bearerAuth,
        params: productIdParamsSchema,
        body: updateCaseBodySchema,
      },
      preHandler: requireAuth,
    },
    async (request) => {
      return updateCaseService(
        (request.params as ProductIdParams).productId,
        request.body as UpdateCaseBody,
      );
    },
  );

  // Protected: delete the case specs linked to a product.
  app.delete(
    '/:productId',
    {
      schema: {
        tags: ['Specs'],
        summary: 'Delete case specs',
        description:
          'Deletes PC case specifications for a product. Requires a Bearer JWT. Returns 404 if the case specs for the product do not exist.',
        security: bearerAuth,
        params: productIdParamsSchema,
      },
      preHandler: requireAuth,
    },
    async (request) => {
      return deleteCaseService((request.params as ProductIdParams).productId);
    },
  );
};
