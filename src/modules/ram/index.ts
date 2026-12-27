import type { FastifyPluginAsync } from 'fastify';
import { ramRoutes } from './routes.js';

// A module is a Fastify plugin that registers all routes for this domain.
const ramModule: FastifyPluginAsync = async (app) => {
  await app.register(ramRoutes);
};

export default ramModule;
