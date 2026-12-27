import { AppError } from '../../lib/errors.js';
import { ramRepository } from './repository.js';
import type { CreateRamBody, UpdateRamBody } from './schema.js';

// Find the RAM specs for a product, or fail with 404 when they do not exist.
export async function getRamService(productId: string) {
  const ram = await ramRepository.findByProductId(productId);
  if (!ram) {
    throw new AppError('RAM not found', 404);
  }

  return ram;
}

// Save new RAM specs for a product and return the created document.
export async function createRamService(data: CreateRamBody) {
  return ramRepository.create(data);
}

// Check the RAM specs exist before updating, then return the updated document.
export async function updateRamService(productId: string, data: UpdateRamBody) {
  const existing = await ramRepository.findByProductId(productId);
  if (!existing) {
    throw new AppError('RAM not found', 404);
  }

  return ramRepository.updateByProductId(productId, data);
}

// Delete the RAM specs for a product and confirm deletion in the response.
export async function deleteRamService(productId: string) {
  const deleted = await ramRepository.deleteByProductId(productId);
  if (!deleted) {
    throw new AppError('RAM not found', 404);
  }

  return { message: 'RAM details deleted' };
}
