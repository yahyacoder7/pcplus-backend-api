import type { FastifyPluginAsync } from 'fastify';
import { productRoutes } from './routes.js';

// A module is a Fastify plugin that registers all routes for this domain.
const productsModule: FastifyPluginAsync = async (app) => {
  await app.register(productRoutes);
};

export default productsModule;
