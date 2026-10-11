import mongoose from 'mongoose';

export async function connectDatabase(url: string): Promise<void> {
  await mongoose.connect(url);
  console.log('MongoDB connected');
}
