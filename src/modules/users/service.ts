import { comparePassword, hashPassword } from '../../lib/bcrypt.js';
import { AppError } from '../../lib/errors.js';
import { signToken } from '../../lib/jwt.js';
import { usersRepository } from './repository.js';
import type { LoginBody, SignupBody } from './schema.js';

// Minimal shape of the database user needed here (keeps this layer decoupled).
interface UserRecord {
  _id: { toString(): string };
  name: string;
  email: string;
  role: string;
  favorites: unknown[];
  cart: unknown[];
}

// Return only safe public fields, so `password` can never be sent in a response.
function sanitizeUser(user: UserRecord) {
  return {
    _id: user._id.toString(),
    name: user.name,
    email: user.email,
    role: user.role as 'user' | 'admin',
    favorites: user.favorites,
    cart: user.cart,
  };
}

// Create a new account and immediately log the user in with a JWT.
export async function signupService(data: SignupBody) {
  const existing = await usersRepository.findByEmail(data.email);
  if (existing) {
    throw new AppError('Email already exists', 400);
  }

  const hashedPassword = await hashPassword(data.password);
  const user = await usersRepository.create({
    name: data.name,
    email: data.email,
    password: hashedPassword,
  });

  const token = signToken({
    id: user._id.toString(),
    role: user.role as 'user' | 'admin',
  });

  return {
    message: 'User created and logged in successfully',
    token,
    user: sanitizeUser(user),
  };
}

// Verify email + password and return a JWT for the logged-in user.
export async function loginService(data: LoginBody) {
  const user = await usersRepository.findByEmail(data.email);

  // Same error for missing user and wrong password, so we don't reveal which
  // emails are registered.
  if (!user || !(await comparePassword(data.password, user.password))) {
    throw new AppError('Invalid email or password', 400);
  }

  const token = signToken({
    id: user._id.toString(),
    role: user.role as 'user' | 'admin',
  });

  return {
    message: 'Login successful',
    token,
    user: sanitizeUser(user),
  };
}

// Return the currently authenticated user's public profile.
export async function getMeService(userId: string) {
  const user = await usersRepository.findById(userId);
  if (!user) {
    throw new AppError('User not found', 404);
  }

  return { user: sanitizeUser(user) };
}
