import mongoose from 'mongoose';
import { env } from './env.js';

// Cache the connection promise across warm invocations (Vercel Serverless)
let cachedPromise = null;

const setupListeners = () => {
  if (mongoose.connection.listenerCount('disconnected') === 0) {
    mongoose.connection.on('disconnected', () => {
      console.warn('⚠ MongoDB disconnected');
    });
  }
  if (mongoose.connection.listenerCount('error') === 0) {
    mongoose.connection.on('error', (err) => {
      console.error('✗ MongoDB error:', err.message);
    });
  }
};

export const connectDB = async () => {
  // Reuse existing connection if ready
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  // Reuse in-flight connection promise
  if (cachedPromise) {
    return cachedPromise;
  }

  cachedPromise = (async () => {
    mongoose.set('strictQuery', true);
    await mongoose.connect(env.MONGO_URI, {
      serverSelectionTimeoutMS: 8000,
      bufferCommands: false, // fail fast instead of buffering for 10s
      maxPoolSize: 10,
    });
    console.log(`✓ MongoDB connected → ${mongoose.connection.host}/${mongoose.connection.name}`);
    setupListeners();
    return mongoose.connection;
  })().catch((err) => {
    cachedPromise = null; // reset so next request can retry
    console.error('✗ MongoDB connection failed:', err.message);
    throw err; // don't process.exit — let the caller decide
  });

  return cachedPromise;
};

export const disconnectDB = async () => {
  await mongoose.connection.close();
  console.log('MongoDB connection closed.');
};