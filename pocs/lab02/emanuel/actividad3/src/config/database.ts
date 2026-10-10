import mongoose from "mongoose";

export async function connectDatabase(): Promise<void> {
  const dbUrl = process.env.DB_URL;

  if (!dbUrl) {
    throw new Error("DB_URL environment variable is not defined");
  }

  await mongoose.connect(dbUrl, {
    serverSelectionTimeoutMS: 5000,
  });

  console.log("MongoDB connected successfully");
}
