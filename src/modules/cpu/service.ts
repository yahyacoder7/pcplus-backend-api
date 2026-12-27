import { AppError } from '../../lib/errors.js';
import { cpuRepository } from './repository.js';
import type { CreateCpuBody, UpdateCpuBody } from './schema.js';

// Find the CPU specs for a product, or fail with 404 when they do not exist.
export async function getCpuService(productId: string) {
  const cpu = await cpuRepository.findByProductId(productId);
  if (!cpu) {
    throw new AppError('CPU not found', 404);
  }

  return cpu;
}

// Save new CPU specs for a product and return the created document.
export async function createCpuService(data: CreateCpuBody) {
  return cpuRepository.create(data);
}

// Check the CPU specs exist before updating, then return the updated document.
export async function updateCpuService(
  productId: string,
  data: UpdateCpuBody,
) {
  const existing = await cpuRepository.findByProductId(productId);
  if (!existing) {
    throw new AppError('CPU not found', 404);
  }

  return cpuRepository.updateByProductId(productId, data);
}

// Delete the CPU specs for a product and confirm deletion in the response.
export async function deleteCpuService(productId: string) {
  const deleted = await cpuRepository.deleteByProductId(productId);
  if (!deleted) {
    throw new AppError('CPU not found', 404);
  }

  return { message: 'CPU details deleted' };
}
