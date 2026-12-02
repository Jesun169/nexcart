import mongoose from 'mongoose';
import { env } from './env.js';

export const connectDB = async () => {
  try {
    mongoose.set('strictQuery', true);

    await mongoose.connect(env.MONGO_URI, {
      serverSelectionTimeoutMS: 5000,
    });

    console.log(`✓ MongoDB connected → ${mongoose.connection.host}/${mongoose.connection.name}`);

    mongoose.connection.on('disconnected', () => {
      console.warn('⚠ MongoDB disconnected');
    });

    mongoose.connection.on('error', (err) => {
      console.error('✗ MongoDB error:', err.message);
    });
  } catch (err) {
    console.error('✗ MongoDB connection failed:', err.message);
    console.error('  Is MongoDB running? Try: Get-Service MongoDB');
    process.exit(1);
  }
};

export const disconnectDB = async () => {
  await mongoose.connection.close();
  console.log('MongoDB connection closed.');
};