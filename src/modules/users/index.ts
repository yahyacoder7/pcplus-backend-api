import type { FastifyPluginAsync } from 'fastify';
import { userRoutes } from './routes.js';

// A module is a Fastify plugin that registers all routes for this domain.
const usersModule: FastifyPluginAsync = async (app) => {
  await app.register(userRoutes);
};

export default usersModule;
