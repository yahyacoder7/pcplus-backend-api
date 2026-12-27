import { GpuModel } from '../../models/Gpu.js';
import type { CreateGpuBody, UpdateGpuBody } from './schema.js';

// Only Mongoose queries live here — no business logic, no request/reply objects.
export const gpuRepository = {
  // Find the GPU specs linked to a product id (or null if missing).
  findByProductId(productId: string) {
    return GpuModel.findOne({ productId });
  },

  // Insert a new GPU document and return the saved document (with its _id).
  create(data: CreateGpuBody) {
    return GpuModel.create(data);
  },

  // Update by product id and return the updated document after running schema validators.
  updateByProductId(productId: string, data: UpdateGpuBody) {
    return GpuModel.findOneAndUpdate({ productId }, data, {
      returnDocument: 'after',
      runValidators: true,
    });
  },

  // Delete by product id and return the removed document (or null if not found).
  deleteByProductId(productId: string) {
    return GpuModel.findOneAndDelete({ productId });
  },
};
