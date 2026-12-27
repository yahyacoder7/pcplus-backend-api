import type { FastifyPluginAsync, FastifyRequest } from 'fastify';
import { AppError } from '../../lib/errors.js';
import { uploadImage, type ImageUpload } from '../../lib/upload.js';
import { requireAuth } from '../../plugins/auth.js';
import {
  createUserProductBodySchema,
  idParamsSchema,
  updateUserProductBodySchema,
} from './schema.js';
import type {
  CreateUserProductBody,
  IdParams,
  UpdateUserProductBody,
} from './schema.js';
import {
  createUserProductService,
  deleteUserProductService,
  listMyPostsService,
  listUserProductsService,
  updateUserProductService,
} from './service.js';

// Read both JSON bodies and multipart form data into one common shape.
async function readInput(
  request: FastifyRequest,
): Promise<{ fields: Record<string, unknown>; image?: ImageUpload }> {
  const fields: Record<string, unknown> = {};

  if (request.isMultipart()) {
    let image: ImageUpload | undefined;

    for await (const part of request.parts()) {
      if (part.type === 'file') {
        const buffer = await part.toBuffer();
        // Only the first file is used; draining any extra files keeps the stream clean.
        if (!image) {
          image = {
            buffer,
            filename: part.filename,
            mimetype: part.mimetype,
          };
        }
      } else {
        // Multipart text fields arrive as strings, so coerce a numeric price.
        const value = part.value;
        fields[part.fieldname] =
          part.fieldname === 'price' &&
          typeof value === 'string' &&
          value.trim() !== '' &&
          !Number.isNaN(Number(value))
            ? Number(value)
            : value;
      }
    }

    return { fields, image };
  }

  return {
    fields:
      request.body &&
      typeof request.body === 'object' &&
      !Array.isArray(request.body)
        ? (request.body as Record<string, unknown>)
        : {},
  };
}

// Validate manually because multipart bodies are parsed after Fastify's schema hooks.
function validateFields(
  request: FastifyRequest,
  schema: object,
  fields: Record<string, unknown>,
): void {
  const validate = request.compileValidationSchema(schema);
  if (!validate(fields)) {
    const first = validate.errors?.[0];
    throw new AppError(
      first ? `${first.instancePath || '/'} ${first.message ?? 'is invalid'}` : 'Invalid request body',
      400,
    );
  }
}

// Store the uploaded image in RustFS under the owner's prefix, if one was sent.
async function uploadIfPresent(
  request: FastifyRequest,
  image?: ImageUpload,
): Promise<string | undefined> {
  return image
    ? uploadImage(request.server.s3, image, `user-products/${request.user!.id}`)
    : undefined;
}

// Routes here are registered under /api/userproducts by src/app.ts.
export const userproductsRoutes: FastifyPluginAsync = async (app) => {
  // Public: list all user posts.
  app.get('/', async () => {
    return listUserProductsService();
  });

  // Protected: list the authenticated user's own posts (before /:id routes).
  app.get('/myposts', { preHandler: requireAuth }, async (request) => {
    return listMyPostsService(request.user!.id);
  });

  // Protected: create a post, accepting JSON or multipart/form-data with one image.
  app.post('/', { preHandler: requireAuth }, async (request, reply) => {
    const { fields, image } = await readInput(request);
    validateFields(request, createUserProductBodySchema, fields);
    const imageUrl = await uploadIfPresent(request, image);
    const created = await createUserProductService(
      request.user!.id,
      fields as CreateUserProductBody,
      imageUrl,
    );
    return reply.code(201).send(created);
  });

  // Protected: update a post, optionally replacing its image.
  app.put(
    '/:id',
    { schema: { params: idParamsSchema }, preHandler: requireAuth },
    async (request) => {
      const { fields, image } = await readInput(request);
      validateFields(request, updateUserProductBodySchema, fields);
      const imageUrl = await uploadIfPresent(request, image);
      return updateUserProductService(
        request.user!.id,
        (request.params as IdParams).id,
        fields as UpdateUserProductBody,
        imageUrl,
      );
    },
  );

  // Protected: delete a post owned by the authenticated user.
  app.delete(
    '/:id',
    { schema: { params: idParamsSchema }, preHandler: requireAuth },
    async (request) => {
      return deleteUserProductService(
        request.user!.id,
        (request.params as IdParams).id,
      );
    },
  );
};
