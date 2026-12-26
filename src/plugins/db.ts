// fastify-plugin (fp) wraps this plugin so Fastify shares its decorations (like app.mongoose)
// with the whole app, instead of keeping them scoped to only this plugin.
import fp from 'fastify-plugin';
import mongoose from 'mongoose';
import { env } from '../config/index.js';

// Tell TypeScript that our Fastify app instance has a `mongoose` property.
// This gives type checking and autocomplete when we use `app.mongoose` elsewhere.
declare module 'fastify' {
  interface FastifyInstance {
    mongoose: typeof mongoose;
  }
}

export const dbPlugin = fp(async (app) => {
  try {
    // Connect to MongoDB using the URI from our validated environment config.
    await mongoose.connect(env.MONGODB_URI, {
      // Use the "pcplus" database name inside the MongoDB server/cluster.
      dbName: 'pcplus',
      // Stop trying to find a MongoDB server after 5 seconds (prevents hanging forever).
      serverSelectionTimeoutMS: 5000,
      // Keep up to 10 reusable database connections ready for app requests.
      maxPoolSize: 10,
    });
    app.log.info('MongoDB connected');
  } catch (error) {
    app.log.error(error, 'MongoDB connection failed');
    // Re-throw the error so Fastify knows startup failed and stops the server.
    throw error;
  }

  // Make the mongoose instance available on the Fastify app as `app.mongoose`.
  app.decorate('mongoose', mongoose);

  // When the Fastify server is closing, close the MongoDB connection cleanly.
  app.addHook('onClose', async () => {
    await mongoose.connection.close();
    app.log.info('MongoDB connection closed');
  });
});

export default dbPlugin;
