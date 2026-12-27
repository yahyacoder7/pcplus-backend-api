import type { FastifyPluginAsync } from 'fastify';
import { motherboardRoutes } from './routes.js';

// A module is a Fastify plugin that registers all routes for this domain.
const motherboardModule: FastifyPluginAsync = async (app) => {
  await app.register(motherboardRoutes);
};

export default motherboardModule;
