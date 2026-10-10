import { CreateSessionDto } from "../types/session.types";

export function validateCreateSession(value: unknown): CreateSessionDto | null {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return null;
  }

  const data = value as Record<string, unknown>;

  if (
    typeof data.accessCode !== "string" ||
    typeof data.description !== "string" ||
    typeof data.url !== "string"
  ) {
    return null;
  }

  const accessCode = data.accessCode.trim();
  const description = data.description.trim();
  const url = data.url.trim();

  if (!accessCode || !description || !url) {
    return null;
  }

  try {
    const parsedUrl = new URL(url);

    if (!["http:", "https:"].includes(parsedUrl.protocol)) {
      return null;
    }
  } catch {
    return null;
  }

  return { accessCode, description, url };
}
