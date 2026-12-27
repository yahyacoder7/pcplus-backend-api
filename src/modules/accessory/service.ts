import { AppError } from '../../lib/errors.js';
import { accessoryRepository } from './repository.js';
import type { CreateAccessoryBody, UpdateAccessoryBody } from './schema.js';

// Find the accessory specs for a product, or fail with 404 when they do not exist.
export async function getAccessoryService(productId: string) {
  const accessory = await accessoryRepository.findByProductId(productId);
  if (!accessory) {
    throw new AppError('Accessory not found', 404);
  }

  return accessory;
}

// Save new accessory specs for a product and return the created document.
export async function createAccessoryService(data: CreateAccessoryBody) {
  return accessoryRepository.create(data);
}

// Check the accessory specs exist before updating, then return the updated document.
export async function updateAccessoryService(
  productId: string,
  data: UpdateAccessoryBody,
) {
  const existing = await accessoryRepository.findByProductId(productId);
  if (!existing) {
    throw new AppError('Accessory not found', 404);
  }

  return accessoryRepository.updateByProductId(productId, data);
}

// Delete the accessory specs for a product and confirm deletion in the response.
export async function deleteAccessoryService(productId: string) {
  const deleted = await accessoryRepository.deleteByProductId(productId);
  if (!deleted) {
    throw new AppError('Accessory not found', 404);
  }

  return { message: 'Accessory details deleted' };
}
