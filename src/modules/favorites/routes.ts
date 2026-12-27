import type { FastifyPluginAsync } from 'fastify';
import { requireAuth } from '../../plugins/auth.js';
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
    { schema: { params: productIdParamsSchema }, preHandler: requireAuth },
    async (request) => {
      return addFavoriteService(
        request.user!.id,
        (request.params as ProductIdParams).productId,
      );
    },
  );

  // Protected: get the current user's favorites with populated product documents.
  app.get('/', { preHandler: requireAuth }, async (request) => {
    return getFavoritesService(request.user!.id);
  });

  // Protected: remove one product from the current user's favorites.
  app.delete(
    '/:productId',
    { schema: { params: productIdParamsSchema }, preHandler: requireAuth },
    async (request) => {
      return removeFavoriteService(
        request.user!.id,
        (request.params as ProductIdParams).productId,
      );
    },
  );
};
