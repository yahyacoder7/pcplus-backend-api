import type { FastifyPluginAsync } from 'fastify';
import { requireAdmin, requireAuth } from '../../plugins/auth.js';
import {
  createProductBodySchema,
  idParamsSchema,
  listProductsQuerySchema,
  updateProductBodySchema,
} from './schema.js';
import type {
  CreateProductBody,
  IdParams,
  ListProductsQuery,
  UpdateProductBody,
} from './schema.js';
import {
  createProductService,
  deleteProductService,
  getProductService,
  listProductsService,
  updateProductService,
} from './service.js';

// Routes here are registered under /api/products by src/app.ts.
export const productRoutes: FastifyPluginAsync = async (app) => {
  // Public: list products with optional category, brand, and price filters.
  app.get(
    '/',
    { schema: { querystring: listProductsQuerySchema } },
    async (request) => {
      return listProductsService(request.query as ListProductsQuery);
    },
  );

  // Public: get one product with the creator's name populated.
  app.get('/:id', { schema: { params: idParamsSchema } }, async (request) => {
    return getProductService((request.params as IdParams).id);
  });

  // Protected: admins create products tied to their own user id (201 Created).
  app.post(
    '/',
    {
      schema: { body: createProductBodySchema },
      preHandler: [requireAuth, requireAdmin],
    },
    async (request, reply) => {
      const product = await createProductService(
        request.body as CreateProductBody,
        request.user!.id,
      );
      return reply.code(201).send(product);
    },
  );

  // Protected: only the admin who created a product may update it.
  app.put(
    '/:id',
    {
      schema: { params: idParamsSchema, body: updateProductBodySchema },
      preHandler: [requireAuth, requireAdmin],
    },
    async (request) => {
      return updateProductService(
        (request.params as IdParams).id,
        request.body as UpdateProductBody,
        request.user!.id,
      );
    },
  );

  // Protected: only the admin who created a product may delete it.
  app.delete(
    '/:id',
    { schema: { params: idParamsSchema }, preHandler: [requireAuth, requireAdmin] },
    async (request) => {
      return deleteProductService((request.params as IdParams).id, request.user!.id);
    },
  );
};
