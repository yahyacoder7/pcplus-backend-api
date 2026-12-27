import type { FastifyPluginAsync } from 'fastify';
import { requireAdmin, requireAuth } from '../../plugins/auth.js';
import { bearerAuth } from '../../plugins/swagger.js';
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
    {
      schema: {
        tags: ['Products'],
        summary: 'List products',
        description:
          'Returns products, optionally filtered by category, brand, minPrice, and maxPrice query parameters. Results include the creator name when available.',
        querystring: listProductsQuerySchema,
      },
    },
    async (request) => {
      return listProductsService(request.query as ListProductsQuery);
    },
  );

  // Public: get one product with the creator's name populated.
  app.get(
    '/:id',
    {
      schema: {
        tags: ['Products'],
        summary: 'Get a product by ID',
        description:
          'Returns a single product by its MongoDB ObjectId, with the creator name populated. Returns 404 if the product does not exist.',
        params: idParamsSchema,
      },
    },
    async (request) => {
      return getProductService((request.params as IdParams).id);
    },
  );

  // Protected: admins create products tied to their own user id (201 Created).
  app.post(
    '/',
    {
      schema: {
        tags: ['Products'],
        summary: 'Create a product',
        description:
          'Creates a catalog product owned by the authenticated admin. Requires a Bearer JWT with the admin role. Returns 201 on success.',
        security: bearerAuth,
        body: createProductBodySchema,
      },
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
      schema: {
        tags: ['Products'],
        summary: 'Update a product',
        description:
          'Updates a product by ID. Requires a Bearer JWT for the admin who created the product; non-owners receive 403 and missing products return 404.',
        security: bearerAuth,
        params: idParamsSchema,
        body: updateProductBodySchema,
      },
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
    {
      schema: {
        tags: ['Products'],
        summary: 'Delete a product',
        description:
          'Deletes a product by ID. Requires a Bearer JWT for the admin who created the product; non-owners receive 403 and missing products return 404.',
        security: bearerAuth,
        params: idParamsSchema,
      },
      preHandler: [requireAuth, requireAdmin],
    },
    async (request) => {
      return deleteProductService((request.params as IdParams).id, request.user!.id);
    },
  );
};
