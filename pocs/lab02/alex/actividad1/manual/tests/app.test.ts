import request from 'supertest';
import { app } from '../src/app';

describe('GET /hello', () => {
  it('should return 200 with the valid name', async () => {
    const response = await request(app).get('/hello?name=Alex');

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ message: 'Hello, Alex' });
  });

  it('should return 400 with an error message', async () => {
    const response = await request(app).get('/hello?name');

    expect(response.status).toBe(400);
    expect(response.body).toEqual({ error: 'error input' });
  });
});