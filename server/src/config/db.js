import mongoose from 'mongoose';

/**
 * Connect to MongoDB. Throws on failure so the caller can decide whether to
 * crash the process (we do — a dashboard with no DB is useless).
 */
export async function connectDB(uri) {
  if (!uri) throw new Error('MONGO_URI is not set');

  mongoose.set('strictQuery', true);
  await mongoose.connect(uri);
  console.log('[db] connected to MongoDB');
  return mongoose.connection;
}
