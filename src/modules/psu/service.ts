import { AppError } from '../../lib/errors.js';
import { psuRepository } from './repository.js';
import type { CreatePsuBody, UpdatePsuBody } from './schema.js';

// Find the PSU specs for a product, or fail with 404 when they do not exist.
export async function getPsuService(productId: string) {
  const psu = await psuRepository.findByProductId(productId);
  if (!psu) {
    throw new AppError('PSU not found', 404);
  }

  return psu;
}

// Save new PSU specs for a product and return the created document.
export async function createPsuService(data: CreatePsuBody) {
  return psuRepository.create(data);
}

// Check the PSU specs exist before updating, then return the updated document.
export async function updatePsuService(productId: string, data: UpdatePsuBody) {
  const existing = await psuRepository.findByProductId(productId);
  if (!existing) {
    throw new AppError('PSU not found', 404);
  }

  return psuRepository.updateByProductId(productId, data);
}

// Delete the PSU specs for a product and confirm deletion in the response.
export async function deletePsuService(productId: string) {
  const deleted = await psuRepository.deleteByProductId(productId);
  if (!deleted) {
    throw new AppError('PSU not found', 404);
  }

  return { message: 'PSU details deleted' };
}
