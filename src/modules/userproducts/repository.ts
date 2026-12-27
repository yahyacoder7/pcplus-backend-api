import type { HydratedDocument } from 'mongoose';
import { UserProductModel } from '../../models/UserProduct.js';
import type { UserProductDoc } from '../../models/UserProduct.js';
import type { CreateUserProductBody } from './schema.js';

// Typed Mongoose document for a user-posted product.
export type UserProductDocument = HydratedDocument<UserProductDoc>;

// Only Mongoose queries live here — no business logic, no request/reply objects.
export const userproductsRepository = {
  // List all posts with the owner's name populated.
  findAllWithOwner() {
    return UserProductModel.find().populate('owner', 'name');
  },

  // List one user's posts, newest first.
  findByOwner(ownerId: string) {
    return UserProductModel.find({ owner: ownerId }).sort({ createdAt: -1 });
  },

  // Look up a post by id (used before ownership checks on update/delete).
  findById(id: string) {
    return UserProductModel.findById(id);
  },

  // Insert a new post and return the saved document.
  create(data: CreateUserProductBody & { owner: string; images: string[] }) {
    return UserProductModel.create(data);
  },

  // Persist changes made to a post document.
  save(product: UserProductDocument) {
    return product.save();
  },

  // Remove a post document.
  delete(product: UserProductDocument) {
    return product.deleteOne();
  },
};
