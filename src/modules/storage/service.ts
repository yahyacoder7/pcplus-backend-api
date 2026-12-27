import { AppError } from '../../lib/errors.js';
import { storageRepository } from './repository.js';
import type { CreateStorageBody, UpdateStorageBody } from './schema.js';

// Find the storage specs for a product, or fail with 404 when they do not exist.
export async function getStorageService(productId: string) {
  const storage = await storageRepository.findByProductId(productId);
  if (!storage) {
    throw new AppError('Storage not found', 404);
  }

  return storage;
}

// Save new storage specs for a product and return the created document.
export async function createStorageService(data: CreateStorageBody) {
  return storageRepository.create(data);
}

// Check the storage specs exist before updating, then return the updated document.
export async function updateStorageService(productId: string, data: UpdateStorageBody) {
  const existing = await storageRepository.findByProductId(productId);
  if (!existing) {
    throw new AppError('Storage not found', 404);
  }

  return storageRepository.updateByProductId(productId, data);
}

// Delete the storage specs for a product and confirm deletion in the response.
export async function deleteStorageService(productId: string) {
  const deleted = await storageRepository.deleteByProductId(productId);
  if (!deleted) {
    throw new AppError('Storage not found', 404);
  }

  return { message: 'Storage details deleted' };
}
