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

// Creating GPU specs requires the linked product id; unknown keys are rejected.
export const createGpuBodySchema = {
  type: 'object',
  properties: {
    productId: { type: 'string', pattern: '^[a-fA-F0-9]{24}$' },
    chipset: { type: 'string' },
    memoryGB: { type: 'number', minimum: 0 },
    memoryType: { type: 'string' },
    coreClockMHz: { type: 'number', minimum: 0 },
    boostClockMHz: { type: 'number', minimum: 0 },
    powerConsumptionW: { type: 'number', minimum: 0 },
  },
  required: ['productId'],
  additionalProperties: false,
} as const;

export type CreateGpuBody = FromSchema<typeof createGpuBodySchema>;

// Updates only touch the spec fields (the linked product id stays fixed).
export const updateGpuBodySchema = {
  type: 'object',
  properties: {
    chipset: { type: 'string' },
    memoryGB: { type: 'number', minimum: 0 },
    memoryType: { type: 'string' },
    coreClockMHz: { type: 'number', minimum: 0 },
    boostClockMHz: { type: 'number', minimum: 0 },
    powerConsumptionW: { type: 'number', minimum: 0 },
  },
  additionalProperties: false,
} as const;

export type UpdateGpuBody = FromSchema<typeof updateGpuBodySchema>;
