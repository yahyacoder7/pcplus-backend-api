import type { HydratedDocument } from 'mongoose';
import { ProductModel } from '../../models/Product.js';
import { UserModel, type UserDoc } from '../../models/User.js';

// Typed Mongoose document for the user who owns the embedded favorites.
export type FavoritesUserDoc = HydratedDocument<UserDoc>;

// Only Mongoose queries live here — no business logic, no request/reply objects.
export const favoritesRepository = {
  // Look up a product before adding it to favorites.
  findProductById(productId: string) {
    return ProductModel.findById(productId);
  },

  // Load the user whose embedded favorites we are going to change.
  findUserById(userId: string) {
    return UserModel.findById(userId);
  },

  // Load the user with each favorite's product document populated.
  findUserWithPopulatedFavorites(userId: string) {
    return UserModel.findById(userId).populate('favorites');
  },

  // Persist changes made to the user's embedded favorites array.
  async saveUser(user: FavoritesUserDoc) {
    return user.save();
  },
};
