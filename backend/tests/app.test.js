import request from 'supertest';
import app from '../app.js';

describe('App Test Suite', () => {
  it('should return 200 OK from the health check route', async () => {
    const res = await request(app).get('/api/health');
    expect(res.statusCode).toEqual(200);
    expect(res.body).toHaveProperty('status', 'success');
    expect(res.body.message).toContain('VSN Traders API is running');
  });

  it('should return 404 for an unknown route', async () => {
    const res = await request(app).get('/api/unknown-route-12345');
    expect(res.statusCode).toEqual(404);
    expect(res.body).toHaveProperty('status', 'error');
  });
});
