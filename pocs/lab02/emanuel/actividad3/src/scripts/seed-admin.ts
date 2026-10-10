import "dotenv/config";

import mongoose from "mongoose";
import { connectDatabase } from "../config/database";
import { ApiKeyModel } from "../models/apikey.model";
import { createApiKey } from "../services/apikey.service";

async function seedAdmin(): Promise<void> {
  try {
    await connectDatabase();

    const existingAdmin = await ApiKeyModel.exists({
      scope: "admin",
    });

    if (existingAdmin) {
      console.log("An admin API key already exists.");
      return;
    }

    const result = await createApiKey("admin");

    console.log("Initial admin API key created.");
    console.log("Save this key securely:");
    console.log(result.apiKey);
  } finally {
    await mongoose.disconnect();
  }
}

seedAdmin().catch((error) => {
  console.error("Failed to create admin API key:", error);
  process.exitCode = 1;
});
