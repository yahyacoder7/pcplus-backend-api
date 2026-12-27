import type { FastifyPluginAsync } from 'fastify';
import { favoritesRoutes } from './routes.js';

// A module is a Fastify plugin that registers all routes for this domain.
const favoritesModule: FastifyPluginAsync = async (app) => {
  await app.register(favoritesRoutes);
};

export default favoritesModule;
