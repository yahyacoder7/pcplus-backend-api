import { Types } from 'mongoose';
import { AppError } from '../../lib/errors.js';
import { reviewsRepository } from './repository.js';
import type { CreateReviewBody } from './schema.js';

// Return a product's reviews with the author's name populated.
export async function getReviewsService(productId: string) {
  const product = await reviewsRepository.findProductWithPopulatedReviews(
    productId,
  );
  if (!product) {
    throw new AppError('Product not found', 404);
  }

  return product.reviews;
}

// Add a new embedded review to the product after checking it exists.
export async function addReviewService(
  userId: string,
  productId: string,
  data: CreateReviewBody,
) {
  const product = await reviewsRepository.findProductById(productId);
  if (!product) {
    throw new AppError('Product not found', 404);
  }

  product.reviews.push({
    user: new Types.ObjectId(userId),
    comment: data.comment,
    rating: data.rating,
  });
  await reviewsRepository.saveProduct(product);

  return {
    message: 'Review added',
    review: product.reviews[product.reviews.length - 1],
  };
}

// Delete one embedded review, allowing only its author to remove it.
export async function deleteReviewService(
  userId: string,
  productId: string,
  reviewId: string,
) {
  const product = await reviewsRepository.findProductById(productId);
  if (!product) {
    throw new AppError('Product not found', 404);
  }

  const review = product.reviews.find(
    (item) => item._id?.toString() === reviewId,
  );
  if (!review) {
    throw new AppError('Review not found', 404);
  }

  // Compare as strings because ObjectId values are not equal to strings.
  if (review.user.toString() !== userId) {
    throw new AppError('Not authorized', 403);
  }

  // Removing in reverse order keeps indices valid while mutating the array.
  for (let i = product.reviews.length - 1; i >= 0; i -= 1) {
    if (product.reviews[i]._id?.toString() === reviewId) {
      product.reviews.splice(i, 1);
    }
  }

  await reviewsRepository.saveProduct(product);
  return { message: 'Review deleted' };
}
