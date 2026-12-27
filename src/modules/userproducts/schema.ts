import type { FromSchema } from 'json-schema-to-ts';

// Validates the 24-character Mongo ObjectId used in :id route params.
export const idParamsSchema = {
  type: 'object',
  properties: {
    id: { type: 'string', pattern: '^[a-fA-F0-9]{24}$' },
  },
  required: ['id'],
} as const;

export type IdParams = FromSchema<typeof idParamsSchema>;

// Creating a post requires the core fields; images may be a URL or a list of URLs.
export const createUserProductBodySchema = {
  type: 'object',
  properties: {
    name: { type: 'string', minLength: 1 },
    description: { type: 'string', minLength: 1 },
    category: { type: 'string', minLength: 1 },
    price: { type: 'number', minimum: 0 },
    location: { type: 'string', minLength: 1 },
    phone: { type: 'string', minLength: 1 },
    images: {
      oneOf: [
        { type: 'string' },
        { type: 'array', items: { type: 'string' } },
      ],
    },
  },
  required: ['name', 'description', 'category', 'price', 'location', 'phone'],
  additionalProperties: false,
} as const;

export type CreateUserProductBody = FromSchema<typeof createUserProductBodySchema>;

// Updates accept the same fields, all optional, and reject unknown keys.
export const updateUserProductBodySchema = {
  type: 'object',
  properties: {
    name: { type: 'string', minLength: 1 },
    description: { type: 'string', minLength: 1 },
    category: { type: 'string', minLength: 1 },
    price: { type: 'number', minimum: 0 },
    location: { type: 'string', minLength: 1 },
    phone: { type: 'string', minLength: 1 },
    images: {
      oneOf: [
        { type: 'string' },
        { type: 'array', items: { type: 'string' } },
      ],
    },
  },
  additionalProperties: false,
} as const;

export type UpdateUserProductBody = FromSchema<typeof updateUserProductBodySchema>;
