import { AppError } from '../../lib/errors.js';
import { productsRepository } from './repository.js';
import type {
  CreateProductBody,
  ListProductsQuery,
  UpdateProductBody,
} from './schema.js';

// Escape regex special characters so a brand filter cannot inject a pattern.
function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// Build a Mongo filter from the optional query params and return newest products first.
export async function listProductsService(query: ListProductsQuery) {
  const filter: Record<string, unknown> = {};

  if (query.category) {
    filter.category = query.category;
  }
  if (query.subCategory) {
    filter.subCategory = query.subCategory;
  }
  if (query.brand) {
    // Exact brand match, ignoring letter casing.
    filter.brand = new RegExp(`^${escapeRegExp(query.brand)}$`, 'i');
  }
  if (query.minPrice !== undefined || query.maxPrice !== undefined) {
    const price: Record<string, number> = {};
    if (query.minPrice !== undefined) {
      price.$gte = Number(query.minPrice);
    }
    if (query.maxPrice !== undefined) {
      price.$lte = Number(query.maxPrice);
    }
    filter.price = price;
  }

  return productsRepository.findWithFilters(filter);
}

// Find one product with the creator's name populated.
export async function getProductService(id: string) {
  const product = await productsRepository.findById(id);
  if (!product) {
    throw new AppError('Product not found', 404);
  }

  return product;
}

// Create a product owned by the authenticated admin and return the saved document.
export async function createProductService(
  data: CreateProductBody,
  userId: string,
) {
  return productsRepository.create({ ...data, userId });
}

// Only the admin who created a product may update it.
export async function updateProductService(
  id: string,
  data: UpdateProductBody,
  userId: string,
) {
  const product = await productsRepository.findByIdRaw(id);
  if (!product) {
    throw new AppError('Product not found', 404);
  }
  if (product.userId.toString() !== userId) {
    throw new AppError('Not allowed', 403);
  }

  Object.assign(product, data);
  await product.save();
  return product;
}

// Only the admin who created a product may delete it.
export async function deleteProductService(id: string, userId: string) {
  const product = await productsRepository.findByIdRaw(id);
  if (!product) {
    throw new AppError('Product not found', 404);
  }
  if (product.userId.toString() !== userId) {
    throw new AppError('Not allowed', 403);
  }

  await product.deleteOne();
  return { message: 'Product deleted successfully' };
}
