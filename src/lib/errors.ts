// Business errors thrown by services (e.g. duplicate email, invalid credentials).
// Fastify's global error handler in src/app.ts uses `statusCode` for the HTTP response.
export class AppError extends Error {
  statusCode: number;

  constructor(message: string, statusCode = 400) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
  }
}
