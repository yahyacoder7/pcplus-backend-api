import { AppError } from '../../lib/errors.js';
import { motherboardRepository } from './repository.js';
import type { CreateMotherboardBody, UpdateMotherboardBody } from './schema.js';

// Find the motherboard specs for a product, or fail with 404 when they do not exist.
export async function getMotherboardService(productId: string) {
  const motherboard = await motherboardRepository.findByProductId(productId);
  if (!motherboard) {
    throw new AppError('Motherboard not found', 404);
  }

  return motherboard;
}

// Save new motherboard specs for a product and return the created document.
export async function createMotherboardService(data: CreateMotherboardBody) {
  return motherboardRepository.create(data);
}

// Check the motherboard specs exist before updating, then return the updated document.
export async function updateMotherboardService(
  productId: string,
  data: UpdateMotherboardBody,
) {
  const existing = await motherboardRepository.findByProductId(productId);
  if (!existing) {
    throw new AppError('Motherboard not found', 404);
  }

  return motherboardRepository.updateByProductId(productId, data);
}

// Delete the motherboard specs for a product and confirm deletion in the response.
export async function deleteMotherboardService(productId: string) {
  const deleted = await motherboardRepository.deleteByProductId(productId);
  if (!deleted) {
    throw new AppError('Motherboard not found', 404);
  }

  return { message: 'Motherboard details deleted' };
}
