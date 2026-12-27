import type { FastifyPluginAsync } from 'fastify';
import { requireAuth } from '../../plugins/auth.js';
import {
  createReviewBodySchema,
  productIdParamsSchema,
  productReviewParamsSchema,
} from './schema.js';
import type {
  CreateReviewBody,
  ProductIdParams,
  ProductReviewParams,
} from './schema.js';
import {
  addReviewService,
  deleteReviewService,
  getReviewsService,
} from './service.js';

// Routes here are registered under /api/reviews by src/app.ts.
export const reviewsRoutes: FastifyPluginAsync = async (app) => {
  // Protected: add a review to a product.
  app.post(
    '/:productId',
    {
      schema: { params: productIdParamsSchema, body: createReviewBodySchema },
      preHandler: requireAuth,
    },
    async (request) => {
      return addReviewService(
        request.user!.id,
        (request.params as ProductIdParams).productId,
        request.body as CreateReviewBody,
      );
    },
  );

  // Public: get all reviews for a product with author names populated.
  app.get(
    '/:productId',
    { schema: { params: productIdParamsSchema } },
    async (request) => {
      return getReviewsService((request.params as ProductIdParams).productId);
    },
  );

  // Protected: delete one of a product's reviews (author only).
  app.delete(
    '/:productId/:reviewId',
    { schema: { params: productReviewParamsSchema }, preHandler: requireAuth },
    async (request) => {
      const { productId, reviewId } = request.params as ProductReviewParams;
      return deleteReviewService(request.user!.id, productId, reviewId);
    },
  );
};
