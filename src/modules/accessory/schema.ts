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

// Creating accessory specs requires the linked product id and the accessory type; unknown keys are rejected.
export const createAccessoryBodySchema = {
  type: 'object',
  properties: {
    productId: { type: 'string', pattern: '^[a-fA-F0-9]{24}$' },
    type: { type: 'string', enum: ['mouse', 'keyboard', 'headset'] },
    connection: { type: 'string' },
    rgb: { type: 'boolean' },
  },
  required: ['productId', 'type'],
  additionalProperties: false,
} as const;

export type CreateAccessoryBody = FromSchema<typeof createAccessoryBodySchema>;

// Updates only touch the spec fields (the linked product id stays fixed).
export const updateAccessoryBodySchema = {
  type: 'object',
  properties: {
    type: { type: 'string', enum: ['mouse', 'keyboard', 'headset'] },
    connection: { type: 'string' },
    rgb: { type: 'boolean' },
  },
  additionalProperties: false,
} as const;

export type UpdateAccessoryBody = FromSchema<typeof updateAccessoryBodySchema>;
