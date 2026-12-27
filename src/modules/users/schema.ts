import type { FromSchema } from 'json-schema-to-ts';

// Fastify validates request bodies with JSON Schema before the handler runs.
// `as const` keeps the literal types so FromSchema can infer exact TS types.
export const signupBodySchema = {
  type: 'object',
  properties: {
    name: { type: 'string', minLength: 1 },
    email: { type: 'string', format: 'email' },
    password: { type: 'string', minLength: 6 },
  },
  required: ['name', 'email', 'password'],
  additionalProperties: false,
} as const;

export type SignupBody = FromSchema<typeof signupBodySchema>;

// Login only needs email and password; extra properties are rejected too.
export const loginBodySchema = {
  type: 'object',
  properties: {
    email: { type: 'string', format: 'email' },
    password: { type: 'string', minLength: 1 },
  },
  required: ['email', 'password'],
  additionalProperties: false,
} as const;

export type LoginBody = FromSchema<typeof loginBodySchema>;
