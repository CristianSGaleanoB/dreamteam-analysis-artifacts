import request from 'supertest';
import app from './app';

describe('GET /hello', () => {
  it('should return 200 OK with greeting when name query parameter is provided', async () => {
    const response = await request(app).get('/hello?name=World');

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ message: 'Hello, World' });
  });

  it('should return 400 Bad Request when name query parameter is missing', async () => {
    const response = await request(app).get('/hello');

    expect(response.status).toBe(400);
    expect(response.body).toHaveProperty('error');
    expect(response.body.error).toBe("The 'name' query parameter is required.");
  });
});
