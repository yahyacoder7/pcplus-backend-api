import { AppError } from '../../lib/errors.js';
import { monitorRepository } from './repository.js';
import type { CreateMonitorBody, UpdateMonitorBody } from './schema.js';

// Find the monitor specs for a product, or fail with 404 when they do not exist.
export async function getMonitorService(productId: string) {
  const monitor = await monitorRepository.findByProductId(productId);
  if (!monitor) {
    throw new AppError('Monitor not found', 404);
  }

  return monitor;
}

// Save new monitor specs for a product and return the created document.
export async function createMonitorService(data: CreateMonitorBody) {
  return monitorRepository.create(data);
}

// Check the monitor specs exist before updating, then return the updated document.
export async function updateMonitorService(
  productId: string,
  data: UpdateMonitorBody,
) {
  const existing = await monitorRepository.findByProductId(productId);
  if (!existing) {
    throw new AppError('Monitor not found', 404);
  }

  return monitorRepository.updateByProductId(productId, data);
}

// Delete the monitor specs for a product and confirm deletion in the response.
export async function deleteMonitorService(productId: string) {
  const deleted = await monitorRepository.deleteByProductId(productId);
  if (!deleted) {
    throw new AppError('Monitor not found', 404);
  }

  return { message: 'Monitor details deleted' };
}
