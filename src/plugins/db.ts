import fp from 'fastify-plugin';
import mongoose from 'mongoose';
import { env } from '../config/index.js';

declare module 'fastify' {
  interface FastifyInstance {
    mongoose: typeof mongoose;
  }
}

export const dbPlugin = fp(async (app) => {
  try {
    await mongoose.connect(env.MONGODB_URI, {
      dbName: 'pcplus',
      serverSelectionTimeoutMS: 5000,
      maxPoolSize: 10,
    });
    app.log.info('MongoDB connected');
  } catch (error) {
    app.log.error(error, 'MongoDB connection failed');
    throw error;
  }

  app.decorate('mongoose', mongoose);

  app.addHook('onClose', async () => {
    await mongoose.connection.close();
    app.log.info('MongoDB connection closed');
  });
});

export default dbPlugin;
