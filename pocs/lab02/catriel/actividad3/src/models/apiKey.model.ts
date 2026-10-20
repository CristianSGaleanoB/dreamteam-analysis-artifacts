import { Schema, model, type Document } from 'mongoose';
import type { ApiKeyData, ApiKeyScope } from '../types/apiKey.types.js';

export interface ApiKeyDocument extends Document {
  apiKey: string;
  scope: ApiKeyScope;
  createdAt: Date;
  updatedAt: Date;
}

const apiKeySchema = new Schema<ApiKeyDocument>(
  {
    apiKey: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      index: true,
    },
    scope: {
      type: String,
      required: true,
      enum: ['standard', 'admin'],
      default: 'standard',
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (_doc, ret: Partial<ApiKeyDocument> & { _id?: unknown; __v?: unknown }) => {
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  },
);

export const ApiKeyModel = model<ApiKeyDocument>('ApiKey', apiKeySchema);
export type { ApiKeyData };
