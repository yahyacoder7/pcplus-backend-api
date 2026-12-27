import { PsuModel } from '../../models/Psu.js';
import type { CreatePsuBody, UpdatePsuBody } from './schema.js';

// Only Mongoose queries live here — no business logic, no request/reply objects.
export const psuRepository = {
  // Find the PSU specs linked to a product id (or null if missing).
  findByProductId(productId: string) {
    return PsuModel.findOne({ productId });
  },

  // Insert a new PSU document and return the saved document (with its _id).
  create(data: CreatePsuBody) {
    return PsuModel.create(data);
  },

  // Update by product id and return the updated document after running schema validators.
  updateByProductId(productId: string, data: UpdatePsuBody) {
    return PsuModel.findOneAndUpdate({ productId }, data, {
      returnDocument: 'after',
      runValidators: true,
    });
  },

  // Delete by product id and return the removed document (or null if not found).
  deleteByProductId(productId: string) {
    return PsuModel.findOneAndDelete({ productId });
  },
};
