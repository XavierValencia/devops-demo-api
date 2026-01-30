const request = require('supertest');
const app = require('../src/index');
const { generateToken, API_KEY } = require('../src/middleware/auth');

describe('DevOps Microservice', () => {
  let validToken;

  beforeAll(() => {
    validToken = generateToken({ user: 'test-user' });
  });

  describe('GET /health', () => {
    it('should return healthy status', async () => {
      const res = await request(app).get('/health');

      expect(res.statusCode).toBe(200);
      expect(res.body.status).toBe('healthy');
      expect(res.body.timestamp).toBeDefined();
    });
  });

  describe('POST /DevOps', () => {
    const validPayload = {
      message: 'This is a test',
      to: 'Juan Perez',
      from: 'Rita Asturia',
      timeToLifeSec: 45
    };

    it('should return correct response with valid request', async () => {
      const res = await request(app)
        .post('/DevOps')
        .set('X-Parse-REST-API-Key', API_KEY)
        .set('X-JWT-KWY', validToken)
        .set('Content-Type', 'application/json')
        .send(validPayload);

      expect(res.statusCode).toBe(200);
      expect(res.body.message).toBe('Hello Juan Perez your message will be send');
    });

    it('should return ERROR without API Key', async () => {
      const res = await request(app)
        .post('/DevOps')
        .set('X-JWT-KWY', validToken)
        .set('Content-Type', 'application/json')
        .send(validPayload);

      expect(res.statusCode).toBe(401);
      expect(res.text).toBe('ERROR');
    });

    it('should return ERROR with invalid API Key', async () => {
      const res = await request(app)
        .post('/DevOps')
        .set('X-Parse-REST-API-Key', 'invalid-key')
        .set('X-JWT-KWY', validToken)
        .set('Content-Type', 'application/json')
        .send(validPayload);

      expect(res.statusCode).toBe(403);
      expect(res.text).toBe('ERROR');
    });

    it('should return ERROR without JWT', async () => {
      const res = await request(app)
        .post('/DevOps')
        .set('X-Parse-REST-API-Key', API_KEY)
        .set('Content-Type', 'application/json')
        .send(validPayload);

      expect(res.statusCode).toBe(401);
      expect(res.text).toBe('ERROR');
    });

    it('should return ERROR with invalid JWT', async () => {
      const res = await request(app)
        .post('/DevOps')
        .set('X-Parse-REST-API-Key', API_KEY)
        .set('X-JWT-KWY', 'invalid-token')
        .set('Content-Type', 'application/json')
        .send(validPayload);

      expect(res.statusCode).toBe(403);
      expect(res.text).toBe('ERROR');
    });

    it('should return error when "to" field is missing', async () => {
      const res = await request(app)
        .post('/DevOps')
        .set('X-Parse-REST-API-Key', API_KEY)
        .set('X-JWT-KWY', validToken)
        .set('Content-Type', 'application/json')
        .send({ message: 'test' });

      expect(res.statusCode).toBe(400);
    });
  });

  describe('Other HTTP Methods on /DevOps', () => {
    it('GET should return ERROR', async () => {
      const res = await request(app)
        .get('/DevOps')
        .set('X-Parse-REST-API-Key', API_KEY)
        .set('X-JWT-KWY', validToken);

      expect(res.statusCode).toBe(405);
      expect(res.text).toBe('ERROR');
    });

    it('PUT should return ERROR', async () => {
      const res = await request(app)
        .put('/DevOps')
        .set('X-Parse-REST-API-Key', API_KEY)
        .set('X-JWT-KWY', validToken)
        .send({ data: 'test' });

      expect(res.statusCode).toBe(405);
      expect(res.text).toBe('ERROR');
    });

    it('DELETE should return ERROR', async () => {
      const res = await request(app)
        .delete('/DevOps')
        .set('X-Parse-REST-API-Key', API_KEY)
        .set('X-JWT-KWY', validToken);

      expect(res.statusCode).toBe(405);
      expect(res.text).toBe('ERROR');
    });

    it('PATCH should return ERROR', async () => {
      const res = await request(app)
        .patch('/DevOps')
        .set('X-Parse-REST-API-Key', API_KEY)
        .set('X-JWT-KWY', validToken)
        .send({ data: 'test' });

      expect(res.statusCode).toBe(405);
      expect(res.text).toBe('ERROR');
    });
  });

  describe('Unknown routes', () => {
    it('should return ERROR for unknown routes', async () => {
      const res = await request(app).get('/unknown');

      expect(res.statusCode).toBe(404);
      expect(res.text).toBe('ERROR');
    });
  });
});
