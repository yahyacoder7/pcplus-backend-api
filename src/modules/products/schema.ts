import type { FromSchema } from 'json-schema-to-ts';

// Matches the category enum in src/models/Product.ts.
const CATEGORIES = [
  'cpu',
  'gpu',
  'motherboard',
  'ram',
  'storage',
  'psu',
  'monitor',
  'case',
  'accessory',
] as const;

// Validates the 24-character Mongo ObjectId used in :id route params.
export const idParamsSchema = {
  type: 'object',
  properties: {
    id: { type: 'string', pattern: '^[a-fA-F0-9]{24}$' },
  },
  required: ['id'],
} as const;

export type IdParams = FromSchema<typeof idParamsSchema>;

// Optional filters for listing products; unknown query keys are rejected.
export const listProductsQuerySchema = {
  type: 'object',
  properties: {
    category: { type: 'string', enum: CATEGORIES },
    subCategory: { type: 'string' },
    brand: { type: 'string' },
    minPrice: { type: 'number' },
    maxPrice: { type: 'number' },
  },
  additionalProperties: false,
} as const;

export type ListProductsQuery = FromSchema<typeof listProductsQuerySchema>;

// Creating a product requires the core fields; extra keys are allowed because
// category-specific specs live in separate category models.
export const createProductBodySchema = {
  type: 'object',
  properties: {
    category: { type: 'string', enum: CATEGORIES },
    subCategory: { type: 'string' },
    brand: { type: 'string' },
    model: { type: 'string' },
    price: { type: 'number', minimum: 0 },
    stock: { type: 'number', default: 0 },
    warrantyMonths: { type: 'number' },
    images: { type: 'array', items: { type: 'string' } },
    reviews: { type: 'array', items: { type: 'object' } },
  },
  required: ['category', 'brand', 'model', 'price'],
  additionalProperties: true,
} as const;

export type CreateProductBody = FromSchema<typeof createProductBodySchema>;

// Updates use the same fields, all optional, and still allow extra spec keys.
export const updateProductBodySchema = {
  type: 'object',
  properties: {
    category: { type: 'string', enum: CATEGORIES },
    subCategory: { type: 'string' },
    brand: { type: 'string' },
    model: { type: 'string' },
    price: { type: 'number', minimum: 0 },
    stock: { type: 'number' },
    warrantyMonths: { type: 'number' },
    images: { type: 'array', items: { type: 'string' } },
    reviews: { type: 'array', items: { type: 'object' } },
  },
  additionalProperties: true,
} as const;

export type UpdateProductBody = FromSchema<typeof updateProductBodySchema>;
