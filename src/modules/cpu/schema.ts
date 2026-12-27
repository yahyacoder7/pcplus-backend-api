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

// Creating CPU specs requires the linked product id; unknown keys are rejected.
export const createCpuBodySchema = {
  type: 'object',
  properties: {
    productId: { type: 'string', pattern: '^[a-fA-F0-9]{24}$' },
    cores: { type: 'integer', minimum: 1 },
    threads: { type: 'integer', minimum: 1 },
    socket: { type: 'string' },
    baseClockGHz: { type: 'number', minimum: 0 },
    boostClockGHz: { type: 'number', minimum: 0 },
    tdpWatt: { type: 'number', minimum: 0 },
    integratedGraphics: { type: 'boolean' },
  },
  required: ['productId'],
  additionalProperties: false,
} as const;

export type CreateCpuBody = FromSchema<typeof createCpuBodySchema>;

// Updates only touch the spec fields (the linked product id stays fixed).
export const updateCpuBodySchema = {
  type: 'object',
  properties: {
    cores: { type: 'integer', minimum: 1 },
    threads: { type: 'integer', minimum: 1 },
    socket: { type: 'string' },
    baseClockGHz: { type: 'number', minimum: 0 },
    boostClockGHz: { type: 'number', minimum: 0 },
    tdpWatt: { type: 'number', minimum: 0 },
    integratedGraphics: { type: 'boolean' },
  },
  additionalProperties: false,
} as const;

export type UpdateCpuBody = FromSchema<typeof updateCpuBodySchema>;
