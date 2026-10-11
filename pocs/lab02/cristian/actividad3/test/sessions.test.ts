import request from "supertest";
import { describe, expect, it } from "vitest";

import { createApp } from "../src/app.js";

describe("GET /webinar/sessions", () => {
  it("returns 401 when api-key is missing", async () => {
    const app = createApp({ apiKeys: [] });

    const response = await request(app).get("/webinar/sessions");

    expect(response.status).toBe(401);
  });
});
