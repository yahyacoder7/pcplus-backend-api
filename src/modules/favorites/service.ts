import { Types } from 'mongoose';
import { AppError } from '../../lib/errors.js';
import { favoritesRepository } from './repository.js';

// Return the authenticated user's favorites with full product details populated.
export async function getFavoritesService(userId: string) {
  const user = await favoritesRepository.findUserWithPopulatedFavorites(userId);
  if (!user) {
    throw new AppError('User not found', 404);
  }

  return user.favorites;
}

// Add a product to the embedded favorites array after checking it exists.
export async function addFavoriteService(userId: string, productId: string) {
  const product = await favoritesRepository.findProductById(productId);
  if (!product) {
    throw new AppError('Product not found', 404);
  }

  const user = await favoritesRepository.findUserById(userId);
  if (!user) {
    throw new AppError('User not found', 404);
  }

  // Compare as strings because ObjectId values are not equal to strings.
  const alreadyFavorite = user.favorites.some(
    (id) => id.toString() === productId,
  );
  if (alreadyFavorite) {
    throw new AppError('Already in favorites', 400);
  }

  user.favorites.push(new Types.ObjectId(productId));
  await favoritesRepository.saveUser(user);
  return { message: 'Added to favorites' };
}

// Remove one product from the embedded favorites array.
export async function removeFavoriteService(userId: string, productId: string) {
  const user = await favoritesRepository.findUserById(userId);
  if (!user) {
    throw new AppError('User not found', 404);
  }

  // Removing in reverse order keeps indices valid while mutating the array.
  for (let i = user.favorites.length - 1; i >= 0; i -= 1) {
    if (user.favorites[i].toString() === productId) {
      user.favorites.splice(i, 1);
    }
  }

  await favoritesRepository.saveUser(user);
  return { message: 'Removed from favorites' };
}
