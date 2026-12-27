import type { FastifyPluginAsync } from 'fastify';
import { requireAuth } from '../../plugins/auth.js';
import { bearerAuth } from '../../plugins/swagger.js';
import { productIdParamsSchema } from './schema.js';
import type { ProductIdParams } from './schema.js';
import {
  addFavoriteService,
  getFavoritesService,
  removeFavoriteService,
} from './service.js';

// Routes here are registered under /api/favorites by src/app.ts.
export const favoritesRoutes: FastifyPluginAsync = async (app) => {
  // Protected: add a product to the current user's favorites.
  app.post(
    '/:productId',
    {
      schema: {
        tags: ['Favorites'],
        summary: 'Add a favorite product',
        description:
          "Adds a product to the authenticated user's favorites (idempotent). Requires a Bearer JWT. Returns 404 if the product does not exist.",
        security: bearerAuth,
        params: productIdParamsSchema,
      },
      preHandler: requireAuth,
    },
    async (request) => {
      return addFavoriteService(
        request.user!.id,
        (request.params as ProductIdParams).productId,
      );
    },
  );

  // Protected: get the current user's favorites with populated product documents.
  app.get(
    '/',
    {
      schema: {
        tags: ['Favorites'],
        summary: 'List favorite products',
        description:
          "Returns the authenticated user's favorites with product documents populated. Requires a Bearer JWT.",
        security: bearerAuth,
      },
      preHandler: requireAuth,
    },
    async (request) => {
      return getFavoritesService(request.user!.id);
    },
  );

  // Protected: remove one product from the current user's favorites.
  app.delete(
    '/:productId',
    {
      schema: {
        tags: ['Favorites'],
        summary: 'Remove a favorite product',
        description:
          "Removes a product from the authenticated user's favorites. Requires a Bearer JWT. Returns 404 if the favorites record does not exist.",
        security: bearerAuth,
        params: productIdParamsSchema,
      },
      preHandler: requireAuth,
    },
    async (request) => {
      return removeFavoriteService(
        request.user!.id,
        (request.params as ProductIdParams).productId,
      );
    },
  );
};
