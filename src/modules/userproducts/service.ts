import { Types } from 'mongoose';
import { AppError } from '../../lib/errors.js';
import { userproductsRepository } from './repository.js';
import type {
  CreateUserProductBody,
  UpdateUserProductBody,
} from './schema.js';

// Public: list all user posts with the owner's name populated.
export async function listUserProductsService() {
  return userproductsRepository.findAllWithOwner();
}

// Protected: list the authenticated user's own posts, newest first.
export async function listMyPostsService(userId: string) {
  return userproductsRepository.findByOwner(userId);
}

// Protected: create a post owned by the authenticated user.
export async function createUserProductService(
  userId: string,
  data: CreateUserProductBody,
  imageUrl?: string,
) {
  // Keep the explicit category check from the old Express route.
  if (!data.category) {
    throw new AppError('Category is required', 400);
  }

  // A newly uploaded file replaces any images sent as plain fields.
  const images = imageUrl
    ? [imageUrl]
    : Array.isArray(data.images)
      ? data.images
      : typeof data.images === 'string' && data.images
        ? [data.images]
        : [];

  return userproductsRepository.create({
    name: data.name,
    description: data.description,
    category: data.category,
    price: data.price,
    location: data.location,
    phone: data.phone,
    images,
    owner: new Types.ObjectId(userId).toString(),
  });
}

// Protected: only the post's owner may update it.
export async function updateUserProductService(
  userId: string,
  id: string,
  data: UpdateUserProductBody,
  imageUrl?: string,
) {
  const product = await userproductsRepository.findById(id);
  if (!product) {
    throw new AppError('Product not found', 404);
  }
  if (product.owner.toString() !== userId) {
    throw new AppError('Not authorized to edit this post', 403);
  }

  // Assign only the fields that were actually provided (allows clearing price to 0).
  if (data.name !== undefined) {
    product.name = data.name;
  }
  if (data.description !== undefined) {
    product.description = data.description;
  }
  if (data.category !== undefined) {
    product.category = data.category;
  }
  if (data.price !== undefined) {
    product.price = data.price;
  }
  if (data.location !== undefined) {
    product.location = data.location;
  }
  if (data.phone !== undefined) {
    product.phone = data.phone;
  }
  if (imageUrl) {
    product.images = [imageUrl];
  }

  return userproductsRepository.save(product);
}

// Protected: only the post's owner may delete it.
export async function deleteUserProductService(userId: string, id: string) {
  const product = await userproductsRepository.findById(id);
  if (!product) {
    throw new AppError('Not found', 404);
  }
  if (product.owner.toString() !== userId) {
    throw new AppError('Not allowed', 403);
  }

  await userproductsRepository.delete(product);
  return { message: 'Deleted successfully' };
}
