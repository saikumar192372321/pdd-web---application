import request from 'supertest';
import app from '../app.js';

describe('Auth Test Suite', () => {
  it('should return 400 when registering with missing fields', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Test User' }); // Missing email and password
    
    expect(res.statusCode).toEqual(400);
    expect(res.body).toHaveProperty('status', 'error');
  });

  it('should return 400 when logging in with missing credentials', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'test@example.com' }); // Missing password
    
    expect(res.statusCode).toEqual(400);
    expect(res.body).toHaveProperty('status', 'error');
  });
});
