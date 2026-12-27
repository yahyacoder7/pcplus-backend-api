import type { FastifyPluginAsync } from 'fastify';
import { userproductsRoutes } from './routes.js';

// A module is a Fastify plugin that registers all routes for this domain.
export const userproductsModule: FastifyPluginAsync = async (app) => {
  await app.register(userproductsRoutes);
};

export default userproductsModule;
