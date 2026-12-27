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

// Creating storage specs requires the linked product id and the storage type; unknown keys are rejected.
export const createStorageBodySchema = {
  type: 'object',
  properties: {
    productId: { type: 'string', pattern: '^[a-fA-F0-9]{24}$' },
    type: { type: 'string', enum: ['ssd', 'hdd'] },
    capacityGB: { type: 'number', minimum: 0 },
    interface: { type: 'string' },
    readSpeedMBs: { type: 'number', minimum: 0 },
    writeSpeedMBs: { type: 'number', minimum: 0 },
  },
  required: ['productId', 'type'],
  additionalProperties: false,
} as const;

export type CreateStorageBody = FromSchema<typeof createStorageBodySchema>;

// Updates only touch the spec fields (the linked product id stays fixed).
export const updateStorageBodySchema = {
  type: 'object',
  properties: {
    type: { type: 'string', enum: ['ssd', 'hdd'] },
    capacityGB: { type: 'number', minimum: 0 },
    interface: { type: 'string' },
    readSpeedMBs: { type: 'number', minimum: 0 },
    writeSpeedMBs: { type: 'number', minimum: 0 },
  },
  additionalProperties: false,
} as const;

export type UpdateStorageBody = FromSchema<typeof updateStorageBodySchema>;
