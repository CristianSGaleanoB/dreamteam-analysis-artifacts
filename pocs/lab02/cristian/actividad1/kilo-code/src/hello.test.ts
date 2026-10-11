import request from 'supertest';
import app from './app';

describe('GET /hello', () => {
  it('should return 200 with greeting message when name is provided', async () => {
    const res = await request(app).get('/hello?name=Cristian');

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ message: 'Hello, Cristian' });
  });

  it('should return 400 when name parameter is missing', async () => {
    const res = await request(app).get('/hello');

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: 'Missing required query parameter: name' });
  });
});
