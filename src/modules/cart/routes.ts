import type { FastifyPluginAsync } from 'fastify';
import { requireAuth } from '../../plugins/auth.js';
import {
  addToCartBodySchema,
  productIdParamsSchema,
  updateCartBodySchema,
} from './schema.js';
import type {
  AddToCartBody,
  ProductIdParams,
  UpdateCartBody,
} from './schema.js';
import {
  addToCartService,
  getCartService,
  removeFromCartService,
  updateCartService,
} from './service.js';

// Routes here are registered under /api/cart by src/app.ts.
export const cartRoutes: FastifyPluginAsync = async (app) => {
  // Protected: get the current user's cart with populated product documents.
  app.get('/', { preHandler: requireAuth }, async (request) => {
    return getCartService(request.user!.id);
  });

  // Protected: add a product (or increase its quantity) in the current user's cart.
  app.post(
    '/',
    { schema: { body: addToCartBodySchema }, preHandler: requireAuth },
    async (request) => {
      return addToCartService(request.user!.id, request.body as AddToCartBody);
    },
  );

  // Protected: set the quantity for one product in the current user's cart.
  app.put(
    '/:productId',
    {
      schema: { params: productIdParamsSchema, body: updateCartBodySchema },
      preHandler: requireAuth,
    },
    async (request) => {
      return updateCartService(
        request.user!.id,
        (request.params as ProductIdParams).productId,
        request.body as UpdateCartBody,
      );
    },
  );

  // Protected: remove one product from the current user's cart.
  app.delete(
    '/:productId',
    { schema: { params: productIdParamsSchema }, preHandler: requireAuth },
    async (request) => {
      return removeFromCartService(
        request.user!.id,
        (request.params as ProductIdParams).productId,
      );
    },
  );
};
