import type { FastifyPluginAsync } from 'fastify';
import { requireAuth } from '../../plugins/auth.js';
import { bearerAuth } from '../../plugins/swagger.js';
import { loginBodySchema, signupBodySchema } from './schema.js';
import type { LoginBody, SignupBody } from './schema.js';
import { getMeService, loginService, signupService } from './service.js';

// Routes here are registered under /api/users by src/app.ts.
export const userRoutes: FastifyPluginAsync = async (app) => {
  // Public: create an account and receive a JWT right away (201 Created).
  app.post(
    '/signup',
    {
      schema: {
        tags: ['Users'],
        summary: 'Create an account',
        description:
          'Registers a new user and returns a JWT plus the public user profile. Returns 201 on success; returns 409 if the email is already in use.',
        body: signupBodySchema,
      },
    },
    async (request, reply) => {
      // Fastify already validated the body against signupBodySchema.
      const result = await signupService(request.body as SignupBody);
      return reply.code(201).send(result);
    },
  );

  // Public: check credentials and receive a JWT.
  app.post(
    '/login',
    {
      schema: {
        tags: ['Users'],
        summary: 'Log in',
        description:
          'Checks email/password credentials and returns a JWT plus the public user profile. Returns 401 for invalid credentials.',
        body: loginBodySchema,
      },
    },
    async (request) => {
      // Fastify already validated the body against loginBodySchema.
      return loginService(request.body as LoginBody);
    },
  );

  // Public: JWT-only auth has no server-side session to clear.
  app.post(
    '/logout',
    {
      schema: {
        tags: ['Users'],
        summary: 'Log out',
        description:
          'Stateless logout acknowledgement. JWT auth has no server-side session to revoke; clients should discard their token.',
      },
    },
    async () => {
      return { message: 'Logout successful' };
    },
  );

  // Protected: requireAuth verifies the Bearer JWT and sets request.user.
  app.get(
    '/me',
    {
      schema: {
        tags: ['Users'],
        summary: 'Get current user',
        description:
          "Returns the authenticated user's profile based on the Bearer JWT. Returns 401 if the token is missing/invalid or 404 if the user no longer exists.",
        security: bearerAuth,
      },
      preHandler: requireAuth,
    },
    async (request) => {
      return getMeService(request.user!.id);
    },
  );
};
