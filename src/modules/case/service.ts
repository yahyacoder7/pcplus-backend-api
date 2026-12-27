import { AppError } from '../../lib/errors.js';
import { caseRepository } from './repository.js';
import type { CreateCaseBody, UpdateCaseBody } from './schema.js';

// Find the case specs for a product, or fail with 404 when they do not exist.
export async function getCaseService(productId: string) {
  const pcCase = await caseRepository.findByProductId(productId);
  if (!pcCase) {
    throw new AppError('Case not found', 404);
  }

  return pcCase;
}

// Save new case specs for a product and return the created document.
export async function createCaseService(data: CreateCaseBody) {
  return caseRepository.create(data);
}

// Check the case specs exist before updating, then return the updated document.
export async function updateCaseService(
  productId: string,
  data: UpdateCaseBody,
) {
  const existing = await caseRepository.findByProductId(productId);
  if (!existing) {
    throw new AppError('Case not found', 404);
  }

  return caseRepository.updateByProductId(productId, data);
}

// Delete the case specs for a product and confirm deletion in the response.
export async function deleteCaseService(productId: string) {
  const deleted = await caseRepository.deleteByProductId(productId);
  if (!deleted) {
    throw new AppError('Case not found', 404);
  }

  return { message: 'Case details deleted' };
}
