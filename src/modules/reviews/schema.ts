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

// Identifies one product and one embedded review inside it.
export const productReviewParamsSchema = {
  type: 'object',
  properties: {
    productId: { type: 'string', pattern: '^[a-fA-F0-9]{24}$' },
    reviewId: { type: 'string', pattern: '^[a-fA-F0-9]{24}$' },
  },
  required: ['productId', 'reviewId'],
} as const;

export type ProductReviewParams = FromSchema<typeof productReviewParamsSchema>;

// A review needs a non-empty comment and a rating from 1 to 5.
export const createReviewBodySchema = {
  type: 'object',
  properties: {
    comment: { type: 'string', minLength: 1 },
    rating: { type: 'integer', minimum: 1, maximum: 5 },
  },
  required: ['comment', 'rating'],
  additionalProperties: false,
} as const;

export type CreateReviewBody = FromSchema<typeof createReviewBodySchema>;
