import { Types } from 'mongoose';
import { AppError } from '../../lib/errors.js';
import { cartRepository } from './repository.js';
import type { AddToCartBody, UpdateCartBody } from './schema.js';

// Return the authenticated user's cart with full product details populated.
export async function getCartService(userId: string) {
  const user = await cartRepository.findUserWithPopulatedCart(userId);
  if (!user) {
    throw new AppError('User not found', 404);
  }

  return user.cart;
}

// Add a product to the cart, or increase its quantity if it is already there.
export async function addToCartService(
  userId: string,
  data: AddToCartBody,
) {
  const product = await cartRepository.findProductById(data.productId);
  if (!product) {
    throw new AppError('Product not found', 404);
  }

  const user = await cartRepository.findUserById(userId);
  if (!user) {
    throw new AppError('User not found', 404);
  }

  const item = user.cart.find(
    (cartItem) => cartItem.product?.toString() === data.productId,
  );
  if (item) {
    item.quantity += data.quantity;
  } else {
    user.cart.push({
      product: new Types.ObjectId(data.productId),
      quantity: data.quantity,
    });
  }

  await cartRepository.saveUser(user);
  return { message: 'Added to cart' };
}

// Replace the quantity of one product already in the cart.
export async function updateCartService(
  userId: string,
  productId: string,
  data: UpdateCartBody,
) {
  const user = await cartRepository.findUserById(userId);
  if (!user) {
    throw new AppError('User not found', 404);
  }

  const item = user.cart.find(
    (cartItem) => cartItem.product?.toString() === productId,
  );
  if (!item) {
    throw new AppError('Product not in cart', 404);
  }

  item.quantity = data.quantity;
  await cartRepository.saveUser(user);
  return { message: 'Cart updated' };
}

// Remove one product from the embedded cart array.
export async function removeFromCartService(
  userId: string,
  productId: string,
) {
  const user = await cartRepository.findUserById(userId);
  if (!user) {
    throw new AppError('User not found', 404);
  }

  // Removing in reverse order keeps indices valid while mutating the array.
  for (let i = user.cart.length - 1; i >= 0; i -= 1) {
    if (user.cart[i].product?.toString() === productId) {
      user.cart.splice(i, 1);
    }
  }

  await cartRepository.saveUser(user);
  return { message: 'Removed from cart' };
}
