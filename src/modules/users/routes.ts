import type { FastifyPluginAsync } from 'fastify';
import { requireAuth } from '../../plugins/auth.js';
import { loginBodySchema, signupBodySchema } from './schema.js';
import type { LoginBody, SignupBody } from './schema.js';
import { getMeService, loginService, signupService } from './service.js';

// Routes here are registered under /api/users by src/app.ts.
export const userRoutes: FastifyPluginAsync = async (app) => {
  // Public: create an account and receive a JWT right away (201 Created).
  app.post('/signup', { schema: { body: signupBodySchema } }, async (request, reply) => {
    // Fastify already validated the body against signupBodySchema.
    const result = await signupService(request.body as SignupBody);
    return reply.code(201).send(result);
  });

  // Public: check credentials and receive a JWT.
  app.post('/login', { schema: { body: loginBodySchema } }, async (request) => {
    // Fastify already validated the body against loginBodySchema.
    return loginService(request.body as LoginBody);
  });

  // Public: JWT-only auth has no server-side session to clear.
  app.post('/logout', async () => {
    return { message: 'Logout successful' };
  });

  // Protected: requireAuth verifies the Bearer JWT and sets request.user.
  app.get('/me', { preHandler: requireAuth }, async (request) => {
    return getMeService(request.user!.id);
  });
};
