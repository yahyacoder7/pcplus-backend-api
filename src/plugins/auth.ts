import fp from 'fastify-plugin';
// Registers cookie support so Fastify can read and set cookies on requests/responses.
// We use it here as the Fastify-friendly replacement for Express-style cookie-parser.
import cookie from '@fastify/cookie';
// Adds JWT helpers to Fastify (for signing and verifying JSON Web Tokens).
import jwt from '@fastify/jwt';
import { env } from '../config/index.js';

// Describes the user data we store inside a JWT and attach to the request.
export interface AuthUser {
  id: string;
  role: 'user' | 'admin';
}

// Tell TypeScript what `request.user` looks like when using @fastify/jwt.
// This keeps our auth user data typed instead of falling back to "any".
declare module '@fastify/jwt' {
  interface FastifyJWT {
    user: AuthUser | null;
  }
}

// Also tell Fastify's request type that `request.user` may hold our AuthUser (or null).
// This makes `request.user` safely typed in route handlers and hooks.
declare module 'fastify' {
  interface FastifyRequest {
    user: AuthUser | null;
  }
}

export const authPlugin = fp(async (app) => {
  // Enable cookie parsing/signing using our secret from environment config.
  await app.register(cookie, { secret: env.COOKIE_SECRET });
  // Enable JWT signing/verification and set tokens to expire in 7 days.
  await app.register(jwt, {
    secret: env.JWT_SECRET,
    sign: { expiresIn: '7d' },
  });

  // No global auth hook is added here on purpose.
  // That keeps public routes like signup/login open, and we can apply auth
  // only to protected routes later (for example, with a route-level preHandler).
});

export default authPlugin;
