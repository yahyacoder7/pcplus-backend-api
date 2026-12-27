import type { HydratedDocument } from 'mongoose';
import { ProductModel } from '../../models/Product.js';
import { UserModel, type UserDoc } from '../../models/User.js';

// Typed Mongoose document for the user who owns the embedded cart.
export type CartUserDoc = HydratedDocument<UserDoc>;

// Only Mongoose queries live here — no business logic, no request/reply objects.
export const cartRepository = {
  // Look up a product before adding it to the cart.
  findProductById(productId: string) {
    return ProductModel.findById(productId);
  },

  // Load the user whose embedded cart we are going to change.
  findUserById(userId: string) {
    return UserModel.findById(userId);
  },

  // Load the user with each cart item's product document populated.
  findUserWithPopulatedCart(userId: string) {
    return UserModel.findById(userId).populate('cart.product');
  },

  // Persist changes made to the user's embedded cart array.
  async saveUser(user: CartUserDoc) {
    return user.save();
  },
};
