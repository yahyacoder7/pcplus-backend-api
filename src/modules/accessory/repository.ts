import { AccessoryModel } from '../../models/Accessory.js';
import type { CreateAccessoryBody, UpdateAccessoryBody } from './schema.js';

// Only Mongoose queries live here — no business logic, no request/reply objects.
export const accessoryRepository = {
  // Find the accessory specs linked to a product id (or null if missing).
  findByProductId(productId: string) {
    return AccessoryModel.findOne({ productId });
  },

  // Insert a new accessory document and return the saved document (with its _id).
  create(data: CreateAccessoryBody) {
    return AccessoryModel.create(data);
  },

  // Update by product id and return the updated document after running schema validators.
  updateByProductId(productId: string, data: UpdateAccessoryBody) {
    return AccessoryModel.findOneAndUpdate({ productId }, data, {
      returnDocument: 'after',
      runValidators: true,
    });
  },

  // Delete by product id and return the removed document (or null if not found).
  deleteByProductId(productId: string) {
    return AccessoryModel.findOneAndDelete({ productId });
  },
};
