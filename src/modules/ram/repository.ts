import { RamModel } from '../../models/Ram.js';
import type { CreateRamBody, UpdateRamBody } from './schema.js';

// Only Mongoose queries live here — no business logic, no request/reply objects.
export const ramRepository = {
  // Find the RAM specs linked to a product id (or null if missing).
  findByProductId(productId: string) {
    return RamModel.findOne({ productId });
  },

  // Insert a new RAM document and return the saved document (with its _id).
  create(data: CreateRamBody) {
    return RamModel.create(data);
  },

  // Update by product id and return the updated document after running schema validators.
  updateByProductId(productId: string, data: UpdateRamBody) {
    return RamModel.findOneAndUpdate({ productId }, data, {
      returnDocument: 'after',
      runValidators: true,
    });
  },

  // Delete by product id and return the removed document (or null if not found).
  deleteByProductId(productId: string) {
    return RamModel.findOneAndDelete({ productId });
  },
};
