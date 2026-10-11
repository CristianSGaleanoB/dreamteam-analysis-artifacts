import request from 'supertest';
import { expect, it } from 'vitest';
import app from '../src/app.js';

it('GET /webinar/health responds 200', async () => {
  const response = await request(app).get('/webinar/health');

  expect(response.status).toBe(200);
});
