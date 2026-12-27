import type { FastifyPluginAsync } from 'fastify';
import { cpuRoutes } from './routes.js';

// A module is a Fastify plugin that registers all routes for this domain.
const cpuModule: FastifyPluginAsync = async (app) => {
  await app.register(cpuRoutes);
};

export default cpuModule;
