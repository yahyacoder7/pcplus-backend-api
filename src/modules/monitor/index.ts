import type { FastifyPluginAsync } from 'fastify';
import { monitorRoutes } from './routes.js';

// A module is a Fastify plugin that registers all routes for this domain.
export const monitorModule: FastifyPluginAsync = async (app) => {
  await app.register(monitorRoutes);
};

export default monitorModule;
