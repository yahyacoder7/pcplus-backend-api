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

// Creating RAM specs requires the linked product id; unknown keys are rejected.
export const createRamBodySchema = {
  type: 'object',
  properties: {
    productId: { type: 'string', pattern: '^[a-fA-F0-9]{24}$' },
    capacityGB: { type: 'number', minimum: 0 },
    type: { type: 'string' },
    speedMHz: { type: 'number', minimum: 0 },
    sticks: { type: 'integer', minimum: 0 },
  },
  required: ['productId'],
  additionalProperties: false,
} as const;

export type CreateRamBody = FromSchema<typeof createRamBodySchema>;

// Updates only touch the spec fields (the linked product id stays fixed).
export const updateRamBodySchema = {
  type: 'object',
  properties: {
    capacityGB: { type: 'number', minimum: 0 },
    type: { type: 'string' },
    speedMHz: { type: 'number', minimum: 0 },
    sticks: { type: 'integer', minimum: 0 },
  },
  additionalProperties: false,
} as const;

export type UpdateRamBody = FromSchema<typeof updateRamBodySchema>;
