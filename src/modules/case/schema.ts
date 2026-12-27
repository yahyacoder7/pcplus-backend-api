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

// Creating case specs requires the linked product id; unknown keys are rejected.
export const createCaseBodySchema = {
  type: 'object',
  properties: {
    productId: { type: 'string', pattern: '^[a-fA-F0-9]{24}$' },
    formFactorSupport: { type: 'array', items: { type: 'string' } },
    fansIncluded: { type: 'number', minimum: 0 },
    rgb: { type: 'boolean' },
  },
  required: ['productId'],
  additionalProperties: false,
} as const;

export type CreateCaseBody = FromSchema<typeof createCaseBodySchema>;

// Updates only touch the spec fields (the linked product id stays fixed).
export const updateCaseBodySchema = {
  type: 'object',
  properties: {
    formFactorSupport: { type: 'array', items: { type: 'string' } },
    fansIncluded: { type: 'number', minimum: 0 },
    rgb: { type: 'boolean' },
  },
  additionalProperties: false,
} as const;

export type UpdateCaseBody = FromSchema<typeof updateCaseBodySchema>;
