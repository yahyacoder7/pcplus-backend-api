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

// Creating motherboard specs requires the linked product id; unknown keys are rejected.
export const createMotherboardBodySchema = {
  type: 'object',
  properties: {
    productId: { type: 'string', pattern: '^[a-fA-F0-9]{24}$' },
    chipset: { type: 'string' },
    socket: { type: 'string' },
    formFactor: { type: 'string' },
    ramType: { type: 'string' },
    maxRamGB: { type: 'number', minimum: 0 },
    ramSlots: { type: 'integer', minimum: 0 },
  },
  required: ['productId'],
  additionalProperties: false,
} as const;

export type CreateMotherboardBody = FromSchema<typeof createMotherboardBodySchema>;

// Updates only touch the spec fields (the linked product id stays fixed).
export const updateMotherboardBodySchema = {
  type: 'object',
  properties: {
    chipset: { type: 'string' },
    socket: { type: 'string' },
    formFactor: { type: 'string' },
    ramType: { type: 'string' },
    maxRamGB: { type: 'number', minimum: 0 },
    ramSlots: { type: 'integer', minimum: 0 },
  },
  additionalProperties: false,
} as const;

export type UpdateMotherboardBody = FromSchema<typeof updateMotherboardBodySchema>;
