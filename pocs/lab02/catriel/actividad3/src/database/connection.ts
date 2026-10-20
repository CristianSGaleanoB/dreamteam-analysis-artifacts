import mongoose from 'mongoose';
import { config } from '../config/env.js';

export async function connectDatabase(uri?: string): Promise<typeof mongoose> {
  const targetUri = uri ?? config.dbUrl;
  return mongoose.connect(targetUri);
}

export async function disconnectDatabase(): Promise<void> {
  await mongoose.disconnect();
}
