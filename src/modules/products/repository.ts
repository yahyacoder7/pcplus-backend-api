import { ProductModel } from '../../models/Product.js';
import type { CreateProductBody, UpdateProductBody } from './schema.js';

// Only Mongoose queries live here — no business logic, no request/reply objects.
export const productsRepository = {
  // Return all products matching a filter, newest first.
  findWithFilters(filter: Record<string, unknown>) {
    return ProductModel.find(filter).sort({ createdAt: -1 });
  },

  // Find one product and include the creator's name.
  findById(id: string) {
    return ProductModel.findById(id).populate('userId', 'name');
  },

  // Insert a new product document and return the saved document (with its _id).
  create(data: CreateProductBody & { userId: string }) {
    return ProductModel.create(data);
  },

  // Find by id without populating, used for ownership checks before updates/deletes.
  findByIdRaw(id: string) {
    return ProductModel.findById(id);
  },

  // Update by id and return the updated document after running schema validators.
  updateById(id: string, data: UpdateProductBody) {
    return ProductModel.findByIdAndUpdate(id, data, {
      new: true,
      runValidators: true,
    });
  },

  // Delete by id and return the removed document (or null if not found).
  deleteById(id: string) {
    return ProductModel.findByIdAndDelete(id);
  },
};
