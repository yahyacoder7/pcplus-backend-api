import { StorageModel } from '../../models/Storage.js';
import type { CreateStorageBody, UpdateStorageBody } from './schema.js';

// Only Mongoose queries live here — no business logic, no request/reply objects.
export const storageRepository = {
  // Find the storage specs linked to a product id (or null if missing).
  findByProductId(productId: string) {
    return StorageModel.findOne({ productId });
  },

  // Insert a new storage document and return the saved document (with its _id).
  create(data: CreateStorageBody) {
    return StorageModel.create(data);
  },

  // Update by product id and return the updated document after running schema validators.
  updateByProductId(productId: string, data: UpdateStorageBody) {
    return StorageModel.findOneAndUpdate({ productId }, data, {
      returnDocument: 'after',
      runValidators: true,
    });
  },

  // Delete by product id and return the removed document (or null if not found).
  deleteByProductId(productId: string) {
    return StorageModel.findOneAndDelete({ productId });
  },
};
