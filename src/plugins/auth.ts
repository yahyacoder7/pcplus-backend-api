import fp from 'fastify-plugin';
// Adds JWT helpers to Fastify (for signing and verifying JSON Web Tokens).
// We use Bearer JWT auth via the `Authorization: Bearer <token>` header.
// @fastify/jwt reads that header by default, so no cookie plugin is needed.
import jwt from '@fastify/jwt';
import type { preHandlerHookHandler } from 'fastify';
import { env } from '../config/index.js';
import { UserModel } from '../models/User.js';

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
  // Enable JWT signing/verification and set tokens to expire in 7 days.
  await app.register(jwt, {
    secret: env.JWT_SECRET,
    sign: { expiresIn: '7d' },
  });

  // No global auth hook is added here on purpose.
  // That keeps public routes like signup/login open, and we apply auth
  // only to protected routes by adding these hooks as route-level preHandlers
  // (replacing the old Express middleware/auth.js and middleware/admin.js).
});

// Protects private routes by requiring a valid Bearer JWT.
// Applied as a route-level `preHandler` (not globally) so public routes stay open.
export const requireAuth: preHandlerHookHandler = async (request, reply) => {
  try {
    // Verify the JWT from the Authorization header and populate `request.user`
    // with the token payload (e.g. { id, role }).
    await request.jwtVerify();

    // Make sure the verified token actually contains a user id we can look up.
    const userId = request.user?.id;
    if (!userId) {
      return reply.code(401).send({ message: 'Not authorized' });
    }

    // Load the real user from the database to be sure the account still exists.
    // We exclude the password field because it should never be attached to requests.
    const user = await UserModel.findById(userId).select('-password');
    if (!user) {
      return reply.code(401).send({ message: 'Not authorized' });
    }

    // Attach a clean, typed auth user object for downstream handlers to use.
    request.user = {
      id: user._id.toString(),
      role: user.role as 'user' | 'admin',
    };
  } catch {
    // Any missing/invalid/expired token (or other verification error) means unauthorized.
    return reply.code(401).send({ message: 'Not authorized' });
  }
};

// Restricts a route to admins only.
// This runs after `requireAuth`, which guarantees `request.user` is set.
export const requireAdmin: preHandlerHookHandler = async (request, reply) => {
  if (request.user?.role !== 'admin') {
    return reply.code(403).send({ message: 'Admins only' });
  }
};

export default authPlugin;
