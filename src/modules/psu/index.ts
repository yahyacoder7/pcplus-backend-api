import type { FastifyPluginAsync } from 'fastify';
import { psuRoutes } from './routes.js';

// A module is a Fastify plugin that registers all routes for this domain.
const psuModule: FastifyPluginAsync = async (app) => {
  await app.register(psuRoutes);
};

export default psuModule;
