const request = require('supertest');
const app = require('./server');

describe('GET /hello', () => {
  test('returns 200 with valid name', async () => {
    const response = await request(app).get('/hello?name=John');
    expect(response.status).toBe(200);
    expect(response.body).toEqual({ message: 'Hello, John' });
  });

  test('returns 400 for missing name', async () => {
    const response = await request(app).get('/hello');
    expect(response.status).toBe(400);
    expect(response.body).toEqual({ error: 'Invalid name' });
  });
});