import type { FastifyPluginAsync } from 'fastify';
import { storageRoutes } from './routes.js';

// A module is a Fastify plugin that registers all routes for this domain.
const storageModule: FastifyPluginAsync = async (app) => {
  await app.register(storageRoutes);
};

export default storageModule;
