import type { HydratedDocument } from 'mongoose';
import { ProductModel, type ProductDoc } from '../../models/Product.js';

// Typed Mongoose document for the product that owns the embedded reviews.
export type ReviewProductDoc = HydratedDocument<ProductDoc>;

// Only Mongoose queries live here — no business logic, no request/reply objects.
export const reviewsRepository = {
  // Look up a product before adding or deleting one of its reviews.
  findProductById(productId: string) {
    return ProductModel.findById(productId);
  },

  // Load the product with each review author's name populated.
  findProductWithPopulatedReviews(productId: string) {
    return ProductModel.findById(productId).populate('reviews.user', 'name');
  },

  // Persist changes made to the product's embedded reviews array.
  async saveProduct(product: ReviewProductDoc) {
    return product.save();
  },
};
