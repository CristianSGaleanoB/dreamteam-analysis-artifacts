import request from 'supertest';
import app from './app';

describe('GET /hello', () => {
  it('returns a greeting for a supplied name', async () => {
    const response = await request(app).get('/hello?name=%20Juan%20José%20');

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ message: 'Hello, Juan José' });
  });

  it('rejects a request without a name', async () => {
    const response = await request(app).get('/hello');

    expect(response.status).toBe(400);
    expect(response.body).toHaveProperty('error');
    expect(response.body.error).toBe('Send a name in the query string.');
  });
});
