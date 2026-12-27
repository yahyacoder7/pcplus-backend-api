import { AppError } from '../../lib/errors.js';
import { gpuRepository } from './repository.js';
import type { CreateGpuBody, UpdateGpuBody } from './schema.js';

// Find the GPU specs for a product, or fail with 404 when they do not exist.
export async function getGpuService(productId: string) {
  const gpu = await gpuRepository.findByProductId(productId);
  if (!gpu) {
    throw new AppError('GPU not found', 404);
  }

  return gpu;
}

// Save new GPU specs for a product and return the created document.
export async function createGpuService(data: CreateGpuBody) {
  return gpuRepository.create(data);
}

// Check the GPU specs exist before updating, then return the updated document.
export async function updateGpuService(
  productId: string,
  data: UpdateGpuBody,
) {
  const existing = await gpuRepository.findByProductId(productId);
  if (!existing) {
    throw new AppError('GPU not found', 404);
  }

  return gpuRepository.updateByProductId(productId, data);
}

// Delete the GPU specs for a product and confirm deletion in the response.
export async function deleteGpuService(productId: string) {
  const deleted = await gpuRepository.deleteByProductId(productId);
  if (!deleted) {
    throw new AppError('GPU not found', 404);
  }

  return { message: 'GPU details deleted' };
}
