import type { FastifyPluginAsync } from 'fastify';
import { requireAuth } from '../../plugins/auth.js';
import { bearerAuth } from '../../plugins/swagger.js';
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
      schema: {
        tags: ['Reviews'],
        summary: 'Add a product review',
        description:
          "Adds a review (rating/comment) for a product on behalf of the authenticated user. Requires a Bearer JWT. Returns 404 if the product does not exist.",
        security: bearerAuth,
        params: productIdParamsSchema,
        body: createReviewBodySchema,
      },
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
    {
      schema: {
        tags: ['Reviews'],
        summary: 'List product reviews',
        description:
          'Returns all reviews for a product with author names populated. Returns 404 if the product does not exist.',
        params: productIdParamsSchema,
      },
    },
    async (request) => {
      return getReviewsService((request.params as ProductIdParams).productId);
    },
  );

  // Protected: delete one of a product's reviews (author only).
  app.delete(
    '/:productId/:reviewId',
    {
      schema: {
        tags: ['Reviews'],
        summary: 'Delete a review',
        description:
          "Deletes a review from a product. Requires a Bearer JWT for the review's author; non-authors receive 403 and missing reviews/products return 404.",
        security: bearerAuth,
        params: productReviewParamsSchema,
      },
      preHandler: requireAuth,
    },
    async (request) => {
      const { productId, reviewId } = request.params as ProductReviewParams;
      return deleteReviewService(request.user!.id, productId, reviewId);
    },
  );
};
