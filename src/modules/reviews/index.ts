import type { FastifyPluginAsync } from 'fastify';
import { reviewsRoutes } from './routes.js';

// A module is a Fastify plugin that registers all routes for this domain.
const reviewsModule: FastifyPluginAsync = async (app) => {
  await app.register(reviewsRoutes);
};

export default reviewsModule;
