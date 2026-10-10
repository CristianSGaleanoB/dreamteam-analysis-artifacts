const request = require('supertest');
const app = require('./app');

describe('GET /hello', () => {
  it('returns 200 with greeting when name is valid', async () => {
    const response = await request(app).get('/hello?name=World');
    expect(response.status).toBe(200);
    expect(response.body).toEqual({ message: 'Hello, World' });
  });

  it('returns 400 with error when name is missing or invalid', async () => {
    const response = await request(app).get('/hello');
    expect(response.status).toBe(400);
    expect(response.body).toEqual({ error: 'Invalid name' });
  });
});
