import type { FastifyPluginAsync } from 'fastify';
import { gpuRoutes } from './routes.js';

// A module is a Fastify plugin that registers all routes for this domain.
const gpuModule: FastifyPluginAsync = async (app) => {
  await app.register(gpuRoutes);
};

export default gpuModule;
