import { CpuModel } from '../../models/Cpu.js';
import type { CreateCpuBody, UpdateCpuBody } from './schema.js';

// Only Mongoose queries live here — no business logic, no request/reply objects.
export const cpuRepository = {
  // Find the CPU specs linked to a product id (or null if missing).
  findByProductId(productId: string) {
    return CpuModel.findOne({ productId });
  },

  // Insert a new CPU document and return the saved document (with its _id).
  create(data: CreateCpuBody) {
    return CpuModel.create(data);
  },

  // Update by product id and return the updated document after running schema validators.
  updateByProductId(productId: string, data: UpdateCpuBody) {
    return CpuModel.findOneAndUpdate({ productId }, data, {
      returnDocument: 'after',
      runValidators: true,
    });
  },

  // Delete by product id and return the removed document (or null if not found).
  deleteByProductId(productId: string) {
    return CpuModel.findOneAndDelete({ productId });
  },
};
