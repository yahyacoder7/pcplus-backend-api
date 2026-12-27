import type { FastifyPluginAsync } from 'fastify';
import { caseRoutes } from './routes.js';

// A module is a Fastify plugin that registers all routes for this domain.
export const caseModule: FastifyPluginAsync = async (app) => {
  await app.register(caseRoutes);
};

export default caseModule;
