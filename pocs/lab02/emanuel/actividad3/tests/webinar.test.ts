import request from "supertest";
import mongoose from "mongoose";

import app from "../src/app";
import { findApiKeyScope } from "../src/services/apikey.service";

jest.mock("../src/services/apikey.service", () => ({
  findApiKeyScope: jest.fn(),
}));

const mockedFindApiKeyScope = jest.mocked(findApiKeyScope);

describe("Webinar API", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("GET /webinar/health returns 503 when DB is disconnected", async () => {
    expect(mongoose.connection.readyState).toBe(0);

    const response = await request(app).get("/webinar/health");

    expect(response.status).toBe(503);
    expect(response.body).toEqual({
      status: "unhealthy",
      database: "disconnected",
    });
  });

  test("POST /webinar/apikeys returns 401 without API key", async () => {
    const response = await request(app)
      .post("/webinar/apikeys")
      .send({ scope: "standard" });

    expect(response.status).toBe(401);
    expect(response.body.error.code).toBe("UNAUTHORIZED");
  });

  test("POST /webinar/apikeys returns 401 with invalid key", async () => {
    mockedFindApiKeyScope.mockResolvedValue(null);

    const response = await request(app)
      .post("/webinar/apikeys")
      .set("api-key", "invalid-key")
      .send({ scope: "standard" });

    expect(response.status).toBe(401);
    expect(response.body.error.code).toBe("UNAUTHORIZED");
  });

  test("POST /webinar/apikeys returns 403 for standard scope", async () => {
    mockedFindApiKeyScope.mockResolvedValue("standard");

    const response = await request(app)
      .post("/webinar/apikeys")
      .set("api-key", "test-standard-key")
      .send({ scope: "admin" });

    expect(response.status).toBe(403);
    expect(response.body.error.code).toBe("FORBIDDEN");
  });
});
