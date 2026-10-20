import { Schema, model, type Document } from 'mongoose';
import type {
  SessionData,
  SessionNetcode,
  SessionScene,
  SessionVideo,
} from '../types/session.types.js';

export interface SessionDocument extends Document {
  sessionId: string;
  accessCode: string;
  description: string;
  url: string;
  video?: SessionVideo;
  scene?: SessionScene;
  netcode?: SessionNetcode;
  createdAt: Date;
  updatedAt: Date;
}

const sessionVideoSchema = new Schema<SessionVideo>(
  {
    hmsToken: { type: String, trim: true },
  },
  { _id: false },
);

const sessionSceneSchema = new Schema<SessionScene>(
  {
    glb: { type: String, trim: true },
    videoPanels: [{ type: String, trim: true }],
  },
  { _id: false },
);

const sessionNetcodeSchema = new Schema<SessionNetcode>(
  {
    url: { type: String, trim: true },
    room: { type: String, trim: true },
    accessToken: { type: String, trim: true },
  },
  { _id: false },
);

const sessionSchema = new Schema<SessionDocument>(
  {
    sessionId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      index: true,
    },
    accessCode: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    url: {
      type: String,
      required: true,
      trim: true,
    },
    video: {
      type: sessionVideoSchema,
      required: false,
    },
    scene: {
      type: sessionSceneSchema,
      required: false,
    },
    netcode: {
      type: sessionNetcodeSchema,
      required: false,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (_doc, ret: Partial<SessionDocument> & { _id?: unknown; __v?: unknown }) => {
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  },
);

export const SessionModel = model<SessionDocument>('Session', sessionSchema);
export type { SessionData };
