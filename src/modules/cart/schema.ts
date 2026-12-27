import type { FromSchema } from 'json-schema-to-ts';

// Validates the 24-character Mongo ObjectId used in :productId route params.
export const productIdParamsSchema = {
  type: 'object',
  properties: {
    productId: { type: 'string', pattern: '^[a-fA-F0-9]{24}$' },
  },
  required: ['productId'],
} as const;

export type ProductIdParams = FromSchema<typeof productIdParamsSchema>;

// Adding an item needs a valid product id and a positive whole quantity.
export const addToCartBodySchema = {
  type: 'object',
  properties: {
    productId: { type: 'string', pattern: '^[a-fA-F0-9]{24}$' },
    quantity: { type: 'integer', minimum: 1 },
  },
  required: ['productId', 'quantity'],
  additionalProperties: false,
} as const;

export type AddToCartBody = FromSchema<typeof addToCartBodySchema>;

// Updating an item only changes its quantity; extra keys are rejected.
export const updateCartBodySchema = {
  type: 'object',
  properties: {
    quantity: { type: 'integer', minimum: 1 },
  },
  required: ['quantity'],
  additionalProperties: false,
} as const;

export type UpdateCartBody = FromSchema<typeof updateCartBodySchema>;
