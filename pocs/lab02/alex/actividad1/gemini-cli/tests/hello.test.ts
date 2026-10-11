import request from 'supertest';
import { app } from '../src/app';

describe('GET /hello', () => {
  it('should return 200 and greeting message for a valid name', async () => {
    const response = await request(app).get('/hello?name=World');

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ message: 'Hello, World' });
  });

  it('should return 400 and error input for an invalid name', async () => {
    const response = await request(app).get('/hello');

    expect(response.status).toBe(400);
    expect(response.body).toEqual({ error: 'error input' });
  });
});
