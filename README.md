# PCPlus API
 
REST API for an online PC store: users, products with per-category specifications, cart, favorites, reviews and community user posts with image uploads.
 
## Contents
 
- [PCPlus API](#pcplus-api)
  - [Contents](#contents)
  - [Tech Stack](#tech-stack)
  - [Getting Started](#getting-started)
    - [Prerequisites](#prerequisites)
    - [Installation](#installation)
    - [Production](#production)
  - [API Documentation](#api-documentation)
  - [Authentication](#authentication)
  - [Image Uploads](#image-uploads)
  - [Scripts](#scripts)
  - [Project Structure](#project-structure)
  - [Known Limitations](#known-limitations)
 
## Tech Stack
 
| Layer | Technology |
| --- | --- |
| Runtime | <img src="https://cdn.jsdelivr.net/npm/devicon@2.18.0/icons/nodejs/nodejs-original.svg" width="20" height="20" alt=""> Node.js 22+ |
| Framework | <img src="https://cdn.simpleicons.org/fastify" width="20" height="20" alt=""> Fastify 5 |
| Language | <img src="https://cdn.jsdelivr.net/npm/devicon@2.18.0/icons/typescript/typescript-original.svg" width="20" height="20" alt=""> TypeScript (ESM) |
| Database | <img src="https://cdn.jsdelivr.net/npm/devicon@2.18.0/icons/mongodb/mongodb-original.svg" width="20" height="20" alt=""> MongoDB 7 |
| ODM | <img src="https://cdn.simpleicons.org/mongoose/880000" width="20" height="20" alt=""> Mongoose 9 |
| Object storage | RustFS 1.0.0 (S3-compatible) |
| Storage client | <img src="https://cdn.simpleicons.org/amazons3/569A31" width="20" height="20" alt=""> AWS SDK for JavaScript v3 |
| Validation | Fastify JSON Schema + `json-schema-to-ts` |
| Documentation | <img src="https://cdn.jsdelivr.net/npm/devicon@2.18.0/icons/swagger/swagger-original.svg" width="20" height="20" alt=""> Swagger (OpenAPI 3.0) |
| Containers | <img src="https://cdn.jsdelivr.net/npm/devicon@2.18.0/icons/docker/docker-original.svg" width="20" height="20" alt=""> Docker Compose |
| Package manager | <img src="https://cdn.jsdelivr.net/npm/devicon@2.18.0/icons/pnpm/pnpm-original.svg" width="20" height="20" alt=""> pnpm 12 or npm 11 |
| Authentication | JWT Bearer token (`@fastify/jwt`) |
 
## Getting Started
 
### Prerequisites
 
- Node.js 22 or later
- pnpm or npm (either works; no package manager is enforced)
- Docker with Docker Compose
 
### Installation
 
1. Install dependencies:
 
   ```bash
   pnpm install
   # or
   npm install
   ```
 
2. Create the environment file:
 
   ```bash
   cp .env.example .env
   ```
 
   Set `MONGODB_URI`, `JWT_SECRET` and the RustFS credentials (`S3_ACCESS_KEY`, `S3_SECRET_KEY`). `CLIENT_ORIGIN` accepts comma-separated frontend origins (by default `http://localhost:5173,http://127.0.0.1:5173`; use `*` to allow any origin during local development). Never commit `.env`.
 
3. Start MongoDB and RustFS:
 
   ```bash
   docker compose up -d
   ```
 
   MongoDB listens on `127.0.0.1:27017`; RustFS serves S3 on `127.0.0.1:9000` and its console on `127.0.0.1:9001`. On startup the API creates the `pcplus-dev` bucket if needed and applies a public-read `s3:GetObject` policy so uploaded images load directly in the browser.
 
4. Start the development server:
 
   ```bash
   pnpm dev
   # or
   npm run dev
   ```
 
   The API is served at `http://localhost:5000` (or the `PORT` set in `.env`). Confirm everything is up with `curl http://localhost:5000/health`.
 
### Production
 
```bash
pnpm typecheck && pnpm build && pnpm start
# or
npm run typecheck && npm run build && npm start
```
 
`build` compiles `src/` to `dist/` and `start` runs `node dist/server.js`. The server shuts down gracefully on `SIGINT` / `SIGTERM`, closing the MongoDB connection and the S3 client.
 
## API Documentation
 
| Resource | URL |
| --- | --- |
| Swagger UI | `http://localhost:5000/api/docs` |
| OpenAPI JSON | `http://localhost:5000/api/docs-json` |
| Health check | `http://localhost:5000/health` (`200 {"status":"ok","mongo":"up","rustfs":"up"}`, `503` when a dependency is down) |

Swagger UI documents all 15 modules, request/response schemas and error responses. Click **Authorize**, paste the JWT from `POST /api/users/login` (or just the token string — Swagger adds `Bearer` automatically), and use **Try it out** on protected endpoints.

CORS allows the origins listed in `CLIENT_ORIGIN`, with `Authorization` and `Content-Type` headers plus `GET`, `POST`, `PUT`, `DELETE`, `OPTIONS` methods. The React frontend can call the API directly from `http://localhost:5173` or `http://127.0.0.1:5173`.

Further reading: [Fastify Architecture Map](docs/FASTIFY_MAP.md).

All routes are prefixed with `/api`. Paths in the table below are relative to that prefix.
 
| Module | Prefix | Endpoints | Access |
| --- | --- | --- | --- |
| Users | `/api/users` | `POST /signup`, `POST /login`, `POST /logout`, `GET /me` | `GET /me` requires auth |
| Products | `/api/products` | `GET /`, `GET /:id`, `POST /`, `PUT /:id`, `DELETE /:id` | writes require admin (owner only on update/delete) |
| Category specs | `/api/cpu`, `/api/gpu`, `/api/motherboard`, `/api/ram`, `/api/storage`, `/api/psu`, `/api/monitor`, `/api/case`, `/api/accessory` | `GET /:productId`, `POST /`, `PUT /:productId`, `DELETE /:productId` | `GET` public, writes require auth |
| Cart | `/api/cart` | `GET /`, `POST /`, `PUT /:productId`, `DELETE /:productId` | requires auth |
| Favorites | `/api/favorites` | `GET /`, `POST /:productId`, `DELETE /:productId` | requires auth |
| Reviews | `/api/reviews` | `GET /:productId`, `POST /:productId`, `DELETE /:productId/:reviewId` | `GET` public, writes require auth (delete = author only) |
| User posts | `/api/userproducts` | `GET /`, `GET /myposts`, `POST /`, `PUT /:id`, `DELETE /:id` | `GET /` public, others require auth (update/delete = owner only) |
 
Request bodies, params and query strings are validated with Fastify JSON Schema; invalid input returns `400` with a descriptive `message`.
 
## Authentication
 
Authentication uses a **JWT Bearer token** valid for 7 days. No cookies are used. All endpoints are public except the protected routes listed above.
 
| Step | Request | Result |
| --- | --- | --- |
| Sign up | `POST /api/users/signup` | Creates an account (role `user`) |
| Log in | `POST /api/users/login` | Returns `{ token, user }` |
| Log out | `POST /api/users/logout` | No-op acknowledgement (tokens are stateless) |
| Current user | `GET /api/users/me` | Returns the authenticated user without the password |
 
Send the token on every protected request:
 
```bash
curl -H "Authorization: Bearer <token>" http://localhost:5000/api/users/me
```
 
`requireAuth` verifies the JWT signature/expiry and checks that the user still exists in MongoDB. `requireAdmin` additionally requires `role: 'admin'`. In Swagger UI, protected operations are marked with a lock icon and use the `bearerAuth` security scheme.

Browser clients must include the `Authorization: Bearer <token>` header on protected requests (e.g. `fetch` with `headers: { Authorization: 'Bearer <token>' }`).
 
## Image Uploads
 
| Constraint | Value |
| --- | --- |
| Request format | `multipart/form-data` (`POST /api/userproducts`, `PUT /api/userproducts/:id`), field `images` |
| Accepted types | `image/*` (other mimetypes return `400 "Only image files are allowed"`) |
| Maximum size | 10 MB |
| Storage | RustFS bucket from `S3_BUCKET` (`pcplus-dev`), key prefix `user-products/<ownerId>/` |
| Returned URL | Built from `S3_PUBLIC_URL` (falls back to `<S3_ENDPOINT>/<S3_BUCKET>/<key>`) |
 
The `userproducts` routes also accept JSON bodies with `images` as a URL string or an array of URL strings. Uploaded files are sent to RustFS via `PutObjectCommand` and replace any `images` fields in the same request.
 
## Scripts
 
Run with `pnpm <script>` or `npm run <script>`.
 
| Script | Description |
| --- | --- |
| `dev` | Start in watch mode with `tsx watch` |
| `build` | Compile TypeScript to `dist/` |
| `start` | Run the compiled application (`node dist/server.js`) |
| `typecheck` | Type-check without emitting files (`tsc --noEmit`) |
 
## Project Structure
 
```text
.
├── src/                  # Application source code
│   ├── config/           # Environment loading and validation
│   ├── lib/              # Shared helpers (errors, jwt, bcrypt, upload)
│   ├── models/           # 12 Mongoose schemas
│   ├── modules/          # 15 domain modules (users, products, 9 specs, cart, ...)
│   ├── plugins/          # db, storage (RustFS), auth (JWT), swagger (OpenAPI)
│   ├── app.ts            # Fastify instance, plugin & module registration, error handler
│   └── server.ts         # Entry point and graceful shutdown
├── docs/                 # Project documentation
├── .env.example          # Environment template
├── docker-compose.yaml   # MongoDB 7 and RustFS 1.0.0 services
└── README.md
```
 
Each module follows `schema.ts` → `routes.ts` → `service.ts` → `repository.ts` → `src/models/`, plus `index.ts`. Further reading: [Fastify Architecture Map](docs/FASTIFY_MAP.md).
 
## Known Limitations
 
- **JWTs are stateless.** There is no token blacklist, so `POST /api/users/logout` does not invalidate an already issued token on the server.
- **No automated test suite yet.** Verification is done with `pnpm typecheck` / `npm run typecheck`, `pnpm build` / `npm run build`, and live HTTP requests against the running server.
- **npm 11 install-scripts notice.** `npm install` may warn that `bcrypt` and `esbuild` have install scripts not covered by `allowScripts`; the prebuilt binaries work as-is, so you can proceed.
- **`COOKIE_SECRET` is required by config validation but unused.** It is kept for compatibility with `.env.example`; authentication is Bearer JWT only.
- **Frontend integration.** Older clients that rely on cookie credentials (`credentials: 'include'`) must be updated to send `Authorization: Bearer <token>`.
