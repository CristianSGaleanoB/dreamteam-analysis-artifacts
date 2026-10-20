export interface SessionVideo {
  hmsToken?: string;
}

export interface SessionScene {
  glb?: string;
  videoPanels?: string[];
}

export interface SessionNetcode {
  url?: string;
  room?: string;
  accessToken?: string;
}

export interface SessionData {
  sessionId: string;
  accessCode: string;
  description: string;
  url: string;
  video?: SessionVideo;
  scene?: SessionScene;
  netcode?: SessionNetcode;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface CreateSessionDTO {
  sessionId: string;
  accessCode: string;
  description: string;
  url: string;
  video?: SessionVideo;
  scene?: SessionScene;
  netcode?: SessionNetcode;
}
