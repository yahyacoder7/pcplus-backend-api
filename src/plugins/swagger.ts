import fp from 'fastify-plugin';
import swagger from '@fastify/swagger';
import swaggerUi from '@fastify/swagger-ui';
import { env } from '../config/index.js';

// Add `security: bearerAuth` to a protected route's schema so Swagger UI
// shows the "Authorize" (Bearer JWT) control for that endpoint.
export const bearerAuth = [{ bearerAuth: [] }] as const;

// Minimal shape of the OpenAPI 3 document fields we enrich below.
interface OperationDoc {
  tags?: string[];
  summary?: string;
  description?: string;
  security?: Array<Record<string, string[]>>;
  requestBody?: Record<string, unknown>;
  responses?: Record<string, { description: string; content?: Record<string, unknown> }>;
}

interface PathDoc {
  get?: OperationDoc;
  post?: OperationDoc;
  put?: OperationDoc;
  delete?: OperationDoc;
  patch?: OperationDoc;
}

interface OpenApiDoc {
  paths?: Record<string, PathDoc | undefined>;
  tags?: Array<{ name: string; description: string }>;
}

// Fields accepted by the multipart userproducts endpoints (JSON or FormData).
const userProductProperties = {
  name: { type: 'string', description: 'Post title' },
  description: { type: 'string', description: 'Post description' },
  category: { type: 'string', description: 'Product category, e.g. gpu or cpu' },
  price: { type: 'number', minimum: 0, description: 'Asking price' },
  location: { type: 'string', description: 'City or area' },
  phone: { type: 'string', description: 'Contact phone number' },
  images: {
    type: 'string',
    format: 'binary',
    description: 'Image file (image/*, max 10 MB); stored in RustFS',
  },
};

function multipartBody(required: boolean): Record<string, unknown> {
  return {
    required,
    content: {
      'multipart/form-data': {
        schema: {
          type: 'object',
          properties: userProductProperties,
          ...(required
            ? { required: ['name', 'description', 'category', 'price', 'location', 'phone'] }
            : {}),
        },
      },
      'application/json': {
        schema: {
          type: 'object',
          properties: {
            ...userProductProperties,
            images: {
              oneOf: [
                { type: 'string', description: 'Image URL' },
                { type: 'array', items: { type: 'string' }, description: 'List of image URLs' },
              ],
            },
          },
          ...(required
            ? { required: ['name', 'description', 'category', 'price', 'location', 'phone'] }
            : {}),
        },
      },
    },
  };
}

// Adds consistent response descriptions and multipart upload docs to the spec
// without attaching response schemas that would change Fastify serialization.
function enrichOpenApi(doc: OpenApiDoc): OpenApiDoc {
  for (const [path, pathItem] of Object.entries(doc.paths ?? {})) {
    if (!pathItem) {
      continue;
    }

    for (const operation of Object.values(pathItem)) {
      if (!operation) {
        continue;
      }

      const isProtected =
        Array.isArray(operation.security) && operation.security.length > 0;
      const responses = operation.responses ?? {};

      responses['400'] ??= { description: 'Bad Request — validation failed' };
      if (isProtected) {
        responses['401'] ??= { description: 'Unauthorized — missing or invalid Bearer token' };
        responses['403'] ??= { description: 'Forbidden — admin role or resource owner required' };
      }
      responses['404'] ??= { description: 'Not Found — resource not found' };
      responses['500'] ??= { description: 'Internal Server Error' };
      operation.responses = responses;
    }

    // userproducts parses multipart fields with request.parts() after validation,
    // so the route cannot carry a body schema; document both formats here instead.
    if (path === '/api/userproducts' && pathItem.post) {
      pathItem.post.requestBody = multipartBody(true);
    }
    if (path === '/api/userproducts/{id}' && pathItem.put) {
      pathItem.put.requestBody = multipartBody(false);
    }
  }

  return doc;
}

// Registers OpenAPI 3 spec generation and Swagger UI at /api/docs.
export const swaggerPlugin = fp(async (app) => {
  await app.register(swagger, {
    openapi: {
      openapi: '3.0.3',
      info: {
        title: 'PCPlus API',
        description:
          'REST API for the PCPlus online store. Authenticate with a Bearer JWT obtained from POST /api/users/login.',
        version: '1.0.0',
      },
      servers: [{ url: `http://localhost:${env.PORT}` }],
      components: {
        securitySchemes: {
          bearerAuth: {
            type: 'http',
            scheme: 'bearer',
            bearerFormat: 'JWT',
          },
        },
      },
      tags: [
        { name: 'Health', description: 'Service health checks' },
        { name: 'Users', description: 'Sign up, log in and current user' },
        { name: 'Products', description: 'Catalog products' },
        { name: 'Specs', description: 'Per-category product specifications' },
        { name: 'Cart', description: 'Shopping cart' },
        { name: 'Favorites', description: 'Favorite products' },
        { name: 'Reviews', description: 'Product reviews' },
        { name: 'User Posts', description: 'Community posts with image uploads' },
      ],
      externalDocs: {
        description: 'Fastify architecture map',
        url: 'https://fastify.dev/docs/latest/',
      },
    },
    transformObject(documentObject) {
      if ('openapiObject' in documentObject) {
        const doc = documentObject.openapiObject as unknown as OpenApiDoc;
        return enrichOpenApi(doc) as unknown as typeof documentObject.openapiObject;
      }
      return documentObject.swaggerObject;
    },
  });

  await app.register(swaggerUi, {
    routePrefix: '/api/docs',
    uiConfig: {
      docExpansion: 'list',
      deepLinking: true,
      persistAuthorization: true,
    },
    staticCSP: true,
  });
});

export default swaggerPlugin;
