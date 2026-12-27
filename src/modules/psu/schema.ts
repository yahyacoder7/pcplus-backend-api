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

// Creating PSU specs requires the linked product id; unknown keys are rejected.
export const createPsuBodySchema = {
  type: 'object',
  properties: {
    productId: { type: 'string', pattern: '^[a-fA-F0-9]{24}$' },
    wattage: { type: 'number', minimum: 0 },
    efficiency: { type: 'string' },
    modular: { type: 'boolean' },
  },
  required: ['productId'],
  additionalProperties: false,
} as const;

export type CreatePsuBody = FromSchema<typeof createPsuBodySchema>;

// Updates only touch the spec fields (the linked product id stays fixed).
export const updatePsuBodySchema = {
  type: 'object',
  properties: {
    wattage: { type: 'number', minimum: 0 },
    efficiency: { type: 'string' },
    modular: { type: 'boolean' },
  },
  additionalProperties: false,
} as const;

export type UpdatePsuBody = FromSchema<typeof updatePsuBodySchema>;
