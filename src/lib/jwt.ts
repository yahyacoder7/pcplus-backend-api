import jwt from 'jsonwebtoken';
import { env } from '../config/index.js';

// The user info we store inside a JWT and read back after verification.
export interface TokenPayload {
  id: string;
  role: 'user' | 'admin';
}

// Create a signed token that expires in 7 days.
// Note: @fastify/jwt in src/plugins/auth.ts verifies tokens with the same
// env.JWT_SECRET (both use HS256), so these tokens work with `requireAuth`.
export const signToken = (payload: TokenPayload): string =>
  jwt.sign(payload, env.JWT_SECRET, { expiresIn: '7d' });
