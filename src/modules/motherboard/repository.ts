import { MotherboardModel } from '../../models/Motherboard.js';
import type { CreateMotherboardBody, UpdateMotherboardBody } from './schema.js';

// Only Mongoose queries live here — no business logic, no request/reply objects.
export const motherboardRepository = {
  // Find the motherboard specs linked to a product id (or null if missing).
  findByProductId(productId: string) {
    return MotherboardModel.findOne({ productId });
  },

  // Insert a new motherboard document and return the saved document (with its _id).
  create(data: CreateMotherboardBody) {
    return MotherboardModel.create(data);
  },

  // Update by product id and return the updated document after running schema validators.
  updateByProductId(productId: string, data: UpdateMotherboardBody) {
    return MotherboardModel.findOneAndUpdate({ productId }, data, {
      returnDocument: 'after',
      runValidators: true,
    });
  },

  // Delete by product id and return the removed document (or null if not found).
  deleteByProductId(productId: string) {
    return MotherboardModel.findOneAndDelete({ productId });
  },
};
