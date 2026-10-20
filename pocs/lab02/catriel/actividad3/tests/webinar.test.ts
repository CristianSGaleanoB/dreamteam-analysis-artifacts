import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { app } from '../src/app.js';
import { connectDatabase, disconnectDatabase } from '../src/database/connection.js';
import { ApiKeyModel } from '../src/models/apiKey.model.js';
import { SessionModel } from '../src/models/session.model.js';

const TEST_ADMIN_KEY = 'test-admin-key-xyz';
const TEST_STANDARD_KEY = 'test-standard-key-abc';

describe('Webinar API Integration Tests', () => {
  before(async () => {
    await connectDatabase('mongodb://localhost:27017/webinar_test_db');
    await ApiKeyModel.deleteMany({});
    await SessionModel.deleteMany({});

    await ApiKeyModel.create([
      { apiKey: TEST_ADMIN_KEY, scope: 'admin' },
      { apiKey: TEST_STANDARD_KEY, scope: 'standard' },
    ]);
  });

  after(async () => {
    await ApiKeyModel.deleteMany({});
    await SessionModel.deleteMany({});
    await disconnectDatabase();
  });

  describe('GET /webinar/health', () => {
    it('should return 200 with status ok without requiring an API key', async () => {
      const response = await request(app).get('/webinar/health');

      assert.equal(response.status, 200);
      assert.equal(response.body.status, 'ok');
      assert.ok(typeof response.body.uptime === 'number');
      assert.ok(typeof response.body.timestamp === 'string');
    });
  });

  describe('Authentication & Authorization', () => {
    it('should return 401 when api-key header is missing', async () => {
      const response = await request(app).get('/webinar/sessions');

      assert.equal(response.status, 401);
      assert.equal(response.body.error, 'Unauthorized');
    });

    it('should return 401 when api-key header is invalid', async () => {
      const response = await request(app)
        .get('/webinar/sessions')
        .set('api-key', 'non-existent-key');

      assert.equal(response.status, 401);
      assert.equal(response.body.error, 'Unauthorized');
    });

    it('should return 403 when standard key tries to list all sessions without token', async () => {
      const response = await request(app)
        .get('/webinar/sessions')
        .set('api-key', TEST_STANDARD_KEY);

      assert.equal(response.status, 403);
      assert.equal(response.body.error, 'Forbidden');
    });
  });

  describe('POST /webinar/sessions', () => {
    it('should return 403 when a standard key tries to create a session', async () => {
      const response = await request(app)
        .post('/webinar/sessions')
        .set('api-key', TEST_STANDARD_KEY)
        .send({
          sessionId: 'ses-101',
          accessCode: 'code-101',
          description: 'Introduction to Node.js',
          url: 'https://example.com/webinar/101',
        });

      assert.equal(response.status, 403);
    });

    it('should return 400 when required fields are missing', async () => {
      const response = await request(app)
        .post('/webinar/sessions')
        .set('api-key', TEST_ADMIN_KEY)
        .send({
          sessionId: 'ses-incomplete',
        });

      assert.equal(response.status, 400);
      assert.equal(response.body.error, 'Bad Request');
    });

    it('should successfully create a new session with admin key', async () => {
      const newSession = {
        sessionId: 'ses-202',
        accessCode: 'access-token-202',
        description: 'Advanced TypeScript Patterns',
        url: 'https://example.com/webinar/202',
        video: {
          hmsToken: 'token_hms_999',
        },
        scene: {
          glb: 'https://assets.example.com/scenes/room.glb',
          videoPanels: ['https://assets.example.com/videos/screen1.mp4'],
        },
        netcode: {
          url: 'wss://netcode.example.com',
          room: 'room-202',
          accessToken: 'netcode-token-202',
        },
      };

      const response = await request(app)
        .post('/webinar/sessions')
        .set('api-key', TEST_ADMIN_KEY)
        .send(newSession);

      assert.equal(response.status, 201);
      assert.equal(response.body.sessionId, 'ses-202');
      assert.equal(response.body.accessCode, 'access-token-202');
      assert.equal(response.body.description, 'Advanced TypeScript Patterns');
      assert.equal(response.body.video?.hmsToken, 'token_hms_999');
      assert.equal(response.body.scene?.glb, 'https://assets.example.com/scenes/room.glb');
      assert.equal(response.body.netcode?.room, 'room-202');
    });

    it('should return 409 when creating session with duplicate sessionId', async () => {
      const response = await request(app)
        .post('/webinar/sessions')
        .set('api-key', TEST_ADMIN_KEY)
        .send({
          sessionId: 'ses-202',
          accessCode: 'code-duplicate',
          description: 'Duplicate session',
          url: 'https://example.com/duplicate',
        });

      assert.equal(response.status, 409);
      assert.equal(response.body.error, 'Conflict');
    });
  });

  describe('GET /webinar/sessions', () => {
    it('should retrieve a session using accessToken with standard key', async () => {
      const response = await request(app)
        .get('/webinar/sessions?accessToken=access-token-202')
        .set('api-key', TEST_STANDARD_KEY);

      assert.equal(response.status, 200);
      assert.equal(response.body.sessionId, 'ses-202');
      assert.equal(response.body.accessCode, 'access-token-202');
    });

    it('should retrieve all sessions when requested by admin without query param', async () => {
      const response = await request(app).get('/webinar/sessions').set('api-key', TEST_ADMIN_KEY);

      assert.equal(response.status, 200);
      assert.ok(Array.isArray(response.body));
      assert.ok(response.body.length >= 1);
    });

    it('should return 404 when accessToken is not found', async () => {
      const response = await request(app)
        .get('/webinar/sessions?accessToken=nonexistent-token')
        .set('api-key', TEST_STANDARD_KEY);

      assert.equal(response.status, 404);
      assert.equal(response.body.error, 'Not Found');
    });
  });

  describe('DELETE /webinar/sessions/:sessionId', () => {
    it('should delete session when requested by admin', async () => {
      const response = await request(app)
        .delete('/webinar/sessions/ses-202')
        .set('api-key', TEST_ADMIN_KEY);

      assert.equal(response.status, 200);
      assert.equal(response.body.sessionId, 'ses-202');

      const checkResponse = await request(app)
        .get('/webinar/sessions?accessToken=access-token-202')
        .set('api-key', TEST_STANDARD_KEY);
      assert.equal(checkResponse.status, 404);
    });

    it('should return 404 when deleting nonexistent session', async () => {
      const response = await request(app)
        .delete('/webinar/sessions/ses-nonexistent')
        .set('api-key', TEST_ADMIN_KEY);

      assert.equal(response.status, 404);
    });
  });

  describe('POST /webinar/apikeys', () => {
    it('should create a new standard API key when requested by admin', async () => {
      const response = await request(app)
        .post('/webinar/apikeys')
        .set('api-key', TEST_ADMIN_KEY)
        .send({
          scope: 'standard',
        });

      assert.equal(response.status, 201);
      assert.equal(response.body.scope, 'standard');
      assert.ok(typeof response.body.apiKey === 'string');
      assert.ok(response.body.apiKey.length > 10);
    });

    it('should return 400 when scope is invalid', async () => {
      const response = await request(app)
        .post('/webinar/apikeys')
        .set('api-key', TEST_ADMIN_KEY)
        .send({
          scope: 'super-admin',
        });

      assert.equal(response.status, 400);
      assert.equal(response.body.error, 'Bad Request');
    });
  });
});
