import { CaseModel } from '../../models/Case.js';
import type { CreateCaseBody, UpdateCaseBody } from './schema.js';

// Only Mongoose queries live here — no business logic, no request/reply objects.
export const caseRepository = {
  // Find the case specs linked to a product id (or null if missing).
  findByProductId(productId: string) {
    return CaseModel.findOne({ productId });
  },

  // Insert a new case document and return the saved document (with its _id).
  create(data: CreateCaseBody) {
    return CaseModel.create(data);
  },

  // Update by product id and return the updated document after running schema validators.
  updateByProductId(productId: string, data: UpdateCaseBody) {
    return CaseModel.findOneAndUpdate({ productId }, data, {
      returnDocument: 'after',
      runValidators: true,
    });
  },

  // Delete by product id and return the removed document (or null if not found).
  deleteByProductId(productId: string) {
    return CaseModel.findOneAndDelete({ productId });
  },
};
