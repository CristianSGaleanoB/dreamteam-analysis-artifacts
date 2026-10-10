const request = require("supertest");
const app = require("./app");

describe("GET hello Endpoint", () => {
  it("should return a 200 response when giving a valid name", async () => {
    const someName = "John";
    const res = await request(app)
      .get(`/hello`)
      .query({ name: `${someName}` });

    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty("message", `Hello, ${someName}`);
  });

  it("should return an error, 400 response when giving an invalid name", async () => {
    const invalidName = " ";
    const res = await request(app).get("/hello");

    expect(res.statusCode).toBe(400);
    expect(res.body).toHaveProperty("error", "Invalid name");
  });
});
