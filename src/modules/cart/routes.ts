import type { FastifyPluginAsync } from 'fastify';
import { requireAuth } from '../../plugins/auth.js';
import { bearerAuth } from '../../plugins/swagger.js';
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
  app.get(
    '/',
    {
      schema: {
        tags: ['Cart'],
        summary: 'Get current cart',
        description:
          "Returns the authenticated user's cart with product documents populated. Requires a Bearer JWT; an empty cart is created on demand if none exists.",
        security: bearerAuth,
      },
      preHandler: requireAuth,
    },
    async (request) => {
      return getCartService(request.user!.id);
    },
  );

  // Protected: add a product (or increase its quantity) in the current user's cart.
  app.post(
    '/',
    {
      schema: {
        tags: ['Cart'],
        summary: 'Add item to cart',
        description:
          "Adds a product to the authenticated user's cart, or increases its quantity if it is already present. Requires a Bearer JWT. Returns 404 if the product does not exist.",
        security: bearerAuth,
        body: addToCartBodySchema,
      },
      preHandler: requireAuth,
    },
    async (request) => {
      return addToCartService(request.user!.id, request.body as AddToCartBody);
    },
  );

  // Protected: set the quantity for one product in the current user's cart.
  app.put(
    '/:productId',
    {
      schema: {
        tags: ['Cart'],
        summary: 'Update cart item quantity',
        description:
          "Sets the quantity for a product already in the authenticated user's cart. Requires a Bearer JWT. Returns 404 if the cart or cart item is not found.",
        security: bearerAuth,
        params: productIdParamsSchema,
        body: updateCartBodySchema,
      },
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
    {
      schema: {
        tags: ['Cart'],
        summary: 'Remove item from cart',
        description:
          "Removes a product from the authenticated user's cart. Requires a Bearer JWT. Returns 404 if the cart does not exist.",
        security: bearerAuth,
        params: productIdParamsSchema,
      },
      preHandler: requireAuth,
    },
    async (request) => {
      return removeFromCartService(
        request.user!.id,
        (request.params as ProductIdParams).productId,
      );
    },
  );
};
