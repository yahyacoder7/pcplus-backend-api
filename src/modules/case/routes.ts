import type { FastifyPluginAsync } from 'fastify';
import { requireAuth } from '../../plugins/auth.js';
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
    { schema: { params: productIdParamsSchema } },
    async (request) => {
      return getCaseService((request.params as ProductIdParams).productId);
    },
  );

  // Protected: create case specs for a product (201 Created).
  app.post(
    '/',
    { schema: { body: createCaseBodySchema }, preHandler: requireAuth },
    async (request, reply) => {
      const pcCase = await createCaseService(request.body as CreateCaseBody);
      return reply.code(201).send(pcCase);
    },
  );

  // Protected: update the case specs linked to a product.
  app.put(
    '/:productId',
    {
      schema: { params: productIdParamsSchema, body: updateCaseBodySchema },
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
    { schema: { params: productIdParamsSchema }, preHandler: requireAuth },
    async (request) => {
      return deleteCaseService((request.params as ProductIdParams).productId);
    },
  );
};
