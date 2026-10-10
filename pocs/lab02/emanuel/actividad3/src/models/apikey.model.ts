import { model, Schema } from "mongoose";
import { ApiKeyData } from "../types/apikey.types";

const apiKeySchema = new Schema<ApiKeyData>({
  keyHash: {
    type: String,
    required: true,
    unique: true,
  },
  scope: {
    type: String,
    enum: ["standard", "admin"],
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

export const ApiKeyModel = model<ApiKeyData>("ApiKey", apiKeySchema);
