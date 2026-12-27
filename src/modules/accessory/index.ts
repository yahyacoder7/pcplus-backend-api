import type { FastifyPluginAsync } from 'fastify';
import { accessoryRoutes } from './routes.js';

// A module is a Fastify plugin that registers all routes for this domain.
export const accessoryModule: FastifyPluginAsync = async (app) => {
  await app.register(accessoryRoutes);
};

export default accessoryModule;
