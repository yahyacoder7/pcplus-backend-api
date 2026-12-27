import type { FastifyPluginAsync } from 'fastify';
import { cartRoutes } from './routes.js';

// A module is a Fastify plugin that registers all routes for this domain.
const cartModule: FastifyPluginAsync = async (app) => {
  await app.register(cartRoutes);
};

export default cartModule;
