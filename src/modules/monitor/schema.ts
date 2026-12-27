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

// Creating monitor specs requires the linked product id; unknown keys are rejected.
export const createMonitorBodySchema = {
  type: 'object',
  properties: {
    productId: { type: 'string', pattern: '^[a-fA-F0-9]{24}$' },
    sizeInch: { type: 'number', minimum: 0 },
    resolution: { type: 'string' },
    refreshRateHz: { type: 'number', minimum: 0 },
    panelType: { type: 'string' },
  },
  required: ['productId'],
  additionalProperties: false,
} as const;

export type CreateMonitorBody = FromSchema<typeof createMonitorBodySchema>;

// Updates only touch the spec fields (the linked product id stays fixed).
export const updateMonitorBodySchema = {
  type: 'object',
  properties: {
    sizeInch: { type: 'number', minimum: 0 },
    resolution: { type: 'string' },
    refreshRateHz: { type: 'number', minimum: 0 },
    panelType: { type: 'string' },
  },
  additionalProperties: false,
} as const;

export type UpdateMonitorBody = FromSchema<typeof updateMonitorBodySchema>;
