/**
 * Authentication Routes Rate Limiting Integration Tests
 * Tests that rate limiting is properly applied to auth endpoints
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import request from 'supertest';
import express from 'express';
import authRoutes from './auth.routes.js';
import { clearRateLimitData } from '../middleware/rateLimiter.js';

describe('Authentication Rate Limiting Integration', () => {
  let app;

  beforeEach(() => {
    // Clear rate limit data before each test
    clearRateLimitData();
    
    // Create a fresh Express app for each test
    app = express();
    app.use(express.json());
    app.use('/api/v1/auth', authRoutes);
  });

  afterEach(() => {
    clearRateLimitData();
  });

  describe('POST /api/v1/auth/login - Rate Limiting', () => {
    it('should allow up to 5 login attempts from same IP', async () => {
      const loginData = {
        email: 'test@example.com',
        password: 'password123'
      };

      // Make 5 requests (should all be processed, though may fail authentication)
      for (let i = 0; i < 5; i++) {
        const response = await request(app)
          .post('/api/v1/auth/login')
          .send(loginData);

        // Should not be rate limited (status 429)
        expect(response.status).not.toBe(429);
      }
    });

    it('should block 6th login attempt from same IP', async () => {
      const loginData = {
        email: 'test@example.com',
        password: 'password123'
      };

      // Make 6 requests
      const responses = [];
      for (let i = 0; i < 6; i++) {
        const response = await request(app)
          .post('/api/v1/auth/login')
          .send(loginData);
        responses.push(response);
      }

      // First 5 should not be rate limited
      for (let i = 0; i < 5; i++) {
        expect(responses[i].status).not.toBe(429);
      }

      // 6th should be rate limited
      expect(responses[5].status).toBe(429);
      expect(responses[5].body).toHaveProperty('error');
      expect(responses[5].body.error.code).toBe('RATE_LIMIT_EXCEEDED');
      expect(responses[5].body.error.message).toContain('prijave');
    });

    it('should return Croatian error message when rate limit exceeded', async () => {
      const loginData = {
        email: 'test@example.com',
        password: 'password123'
      };

      // Exceed rate limit
      for (let i = 0; i < 6; i++) {
        await request(app)
          .post('/api/v1/auth/login')
          .send(loginData);
      }

      // Make one more request to check error message
      const response = await request(app)
        .post('/api/v1/auth/login')
        .send(loginData);

      expect(response.status).toBe(429);
      expect(response.body.error.message).toBe('Previše pokušaja prijave. Pokušajte ponovo za 15 minuta.');
    });
  });

  describe('POST /api/v1/auth/register - Rate Limiting', () => {
    it('should allow up to 5 registration attempts from same IP', async () => {
      // Make 5 requests (should all be processed)
      for (let i = 0; i < 5; i++) {
        const registerData = {
          email: `test${i}@example.com`,
          password: 'SecurePass123!',
          firstName: 'Test',
          lastName: 'User'
        };

        const response = await request(app)
          .post('/api/v1/auth/register')
          .send(registerData);

        // Should not be rate limited
        expect(response.status).not.toBe(429);
      }
    });

    it('should block 6th registration attempt from same IP', async () => {
      // Make 6 requests
      const responses = [];
      for (let i = 0; i < 6; i++) {
        const registerData = {
          email: `test${i}@example.com`,
          password: 'SecurePass123!',
          firstName: 'Test',
          lastName: 'User'
        };

        const response = await request(app)
          .post('/api/v1/auth/register')
          .send(registerData);
        responses.push(response);
      }

      // First 5 should not be rate limited
      for (let i = 0; i < 5; i++) {
        expect(responses[i].status).not.toBe(429);
      }

      // 6th should be rate limited
      expect(responses[5].status).toBe(429);
      expect(responses[5].body.error.code).toBe('RATE_LIMIT_EXCEEDED');
    });
  });

  describe('Rate Limiting Across Different IPs', () => {
    it('should track rate limits separately per IP address', async () => {
      const loginData = {
        email: 'test@example.com',
        password: 'password123'
      };

      // IP 1 makes 5 requests (at limit)
      for (let i = 0; i < 5; i++) {
        const response = await request(app)
          .post('/api/v1/auth/login')
          .set('X-Forwarded-For', '192.168.1.1')
          .send(loginData);
        
        expect(response.status).not.toBe(429);
      }

      // IP 2 makes 5 requests (should also be allowed, different IP)
      for (let i = 0; i < 5; i++) {
        const response = await request(app)
          .post('/api/v1/auth/login')
          .set('X-Forwarded-For', '192.168.1.2')
          .send(loginData);
        
        expect(response.status).not.toBe(429);
      }

      // IP 1 tries again (should be blocked)
      const blockedResponse = await request(app)
        .post('/api/v1/auth/login')
        .set('X-Forwarded-For', '192.168.1.1')
        .send(loginData);

      expect(blockedResponse.status).toBe(429);
    });
  });

  describe('Mixed Auth Endpoints', () => {
    it('should apply rate limit across both login and register endpoints', async () => {
      // Make 3 login attempts
      for (let i = 0; i < 3; i++) {
        await request(app)
          .post('/api/v1/auth/login')
          .send({ email: 'test@example.com', password: 'pass' });
      }

      // Make 2 register attempts
      for (let i = 0; i < 2; i++) {
        await request(app)
          .post('/api/v1/auth/register')
          .send({ 
            email: `test${i}@example.com`, 
            password: 'SecurePass123!',
            firstName: 'Test',
            lastName: 'User'
          });
      }

      // Total is 5, next request (login or register) should be blocked
      const response = await request(app)
        .post('/api/v1/auth/login')
        .send({ email: 'test@example.com', password: 'pass' });

      expect(response.status).toBe(429);
      expect(response.body.error.code).toBe('RATE_LIMIT_EXCEEDED');
    });
  });
});
