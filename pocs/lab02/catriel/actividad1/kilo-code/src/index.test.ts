import request from "supertest";
import app from "./index";

describe("GET /hello", () => {
  it("returns 200 with a greeting for a valid name", async () => {
    const res = await request(app).get("/hello?name=Alice");

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ message: "Hello, Alice" });
  });

  it("returns 400 with error input for invalid name", async () => {
    const res = await request(app).get("/hello?name=");

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: "error input" });
  });
});