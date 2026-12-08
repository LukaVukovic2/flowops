/**
 * Rate Limiter Middleware Tests
 * Tests for rate limiting functionality
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import createRateLimiter, { authRateLimiter, apiRateLimiter, clearRateLimitData } from './rateLimiter.js';

describe('Rate Limiter Middleware', () => {
  let req, res, next;

  beforeEach(() => {
    // Clear rate limit data before each test
    clearRateLimitData();
    
    // Reset mocks before each test
    req = {
      ip: '192.168.1.100',
      connection: { remoteAddress: '192.168.1.100' }
    };
    res = {
      status: vi.fn().mockReturnThis(),
      json: vi.fn().mockReturnThis()
    };
    next = vi.fn();
  });

  describe('createRateLimiter', () => {
    it('should allow requests within the limit', () => {
      const limiter = createRateLimiter({ max: 5, windowMs: 60000 });

      // Make 5 requests (within limit)
      for (let i = 0; i < 5; i++) {
        limiter(req, res, next);
      }

      // All requests should pass through
      expect(next).toHaveBeenCalledTimes(5);
      expect(res.status).not.toHaveBeenCalled();
    });

    it('should block requests exceeding the limit', () => {
      const limiter = createRateLimiter({ max: 3, windowMs: 60000 });

      // Make 4 requests (exceeds limit of 3)
      for (let i = 0; i < 4; i++) {
        limiter(req, res, next);
      }

      // First 3 should pass, 4th should be blocked
      expect(next).toHaveBeenCalledTimes(3);
      expect(res.status).toHaveBeenCalledWith(429);
      expect(res.json).toHaveBeenCalledWith({
        error: {
          code: 'RATE_LIMIT_EXCEEDED',
          message: expect.any(String)
        }
      });
    });

    it('should return custom error message when rate limit exceeded', () => {
      const customMessage = 'Custom rate limit message';
      const limiter = createRateLimiter({ max: 2, windowMs: 60000, message: customMessage });

      // Exceed limit
      for (let i = 0; i < 3; i++) {
        limiter(req, res, next);
      }

      expect(res.json).toHaveBeenCalledWith({
        error: {
          code: 'RATE_LIMIT_EXCEEDED',
          message: customMessage
        }
      });
    });

    it('should track requests per IP address', () => {
      const limiter = createRateLimiter({ max: 2, windowMs: 60000 });

      const req1 = { ip: '192.168.1.1', connection: { remoteAddress: '192.168.1.1' } };
      const req2 = { ip: '192.168.1.2', connection: { remoteAddress: '192.168.1.2' } };

      // IP1 makes 2 requests (at limit)
      limiter(req1, res, next);
      limiter(req1, res, next);

      // IP2 makes 2 requests (at limit, but different IP)
      limiter(req2, res, next);
      limiter(req2, res, next);

      // All 4 requests should pass (2 per IP)
      expect(next).toHaveBeenCalledTimes(4);
      expect(res.status).not.toHaveBeenCalled();

      // Now IP1 tries again (should be blocked)
      limiter(req1, res, next);
      expect(res.status).toHaveBeenCalledWith(429);
    });

    it('should use connection.remoteAddress if ip is not available', () => {
      const limiter = createRateLimiter({ max: 2, windowMs: 60000 });

      const reqWithoutIp = {
        connection: { remoteAddress: '192.168.1.50' }
      };

      limiter(reqWithoutIp, res, next);
      limiter(reqWithoutIp, res, next);
      limiter(reqWithoutIp, res, next);

      // First 2 should pass, 3rd should be blocked
      expect(next).toHaveBeenCalledTimes(2);
      expect(res.status).toHaveBeenCalledWith(429);
    });

    it('should reset window after time expires', (done) => {
      const windowMs = 100; // Very short window for testing
      const limiter = createRateLimiter({ max: 2, windowMs });

      // Make 2 requests (at limit)
      limiter(req, res, next);
      limiter(req, res, next);

      expect(next).toHaveBeenCalledTimes(2);

      // Wait for window to expire
      setTimeout(() => {
        // Should allow new requests after window expires
        limiter(req, res, next);
        expect(next).toHaveBeenCalledTimes(3);
        expect(res.status).not.toHaveBeenCalled();
        done();
      }, windowMs + 10);
    }, 200);
  });

  describe('authRateLimiter', () => {
    it('should have stricter limits (5 requests per 15 minutes)', () => {
      // Make 5 requests (should pass)
      for (let i = 0; i < 5; i++) {
        authRateLimiter(req, res, next);
      }

      expect(next).toHaveBeenCalledTimes(5);

      // 6th request should be blocked
      authRateLimiter(req, res, next);
      expect(res.status).toHaveBeenCalledWith(429);
      expect(res.json).toHaveBeenCalledWith({
        error: {
          code: 'RATE_LIMIT_EXCEEDED',
          message: expect.stringContaining('prijave')
        }
      });
    });

    it('should return Croatian error message for auth endpoints', () => {
      // Exceed limit
      for (let i = 0; i < 6; i++) {
        authRateLimiter(req, res, next);
      }

      expect(res.json).toHaveBeenCalledWith({
        error: {
          code: 'RATE_LIMIT_EXCEEDED',
          message: 'Previše pokušaja prijave. Pokušajte ponovo za 15 minuta.'
        }
      });
    });
  });

  describe('apiRateLimiter', () => {
    it('should allow 100 requests per 15 minutes', () => {
      // Make 100 requests (should pass)
      for (let i = 0; i < 100; i++) {
        apiRateLimiter(req, res, next);
      }

      expect(next).toHaveBeenCalledTimes(100);

      // 101st request should be blocked
      apiRateLimiter(req, res, next);
      expect(res.status).toHaveBeenCalledWith(429);
    });

    it('should return Croatian error message for general API', () => {
      // Exceed limit
      for (let i = 0; i < 101; i++) {
        apiRateLimiter(req, res, next);
      }

      expect(res.json).toHaveBeenCalledWith({
        error: {
          code: 'RATE_LIMIT_EXCEEDED',
          message: expect.stringContaining('zahtjeva')
        }
      });
    });
  });

  describe('Edge Cases', () => {
    it('should handle requests with no IP address gracefully', () => {
      const limiter = createRateLimiter({ max: 2, windowMs: 60000 });
      const reqNoIp = { connection: {} };

      // Should not crash, should use undefined as key
      limiter(reqNoIp, res, next);
      expect(next).toHaveBeenCalled();
    });

    it('should handle concurrent requests from same IP', () => {
      const limiter = createRateLimiter({ max: 5, windowMs: 60000 });

      // Simulate concurrent requests
      const promises = [];
      for (let i = 0; i < 10; i++) {
        promises.push(
          new Promise((resolve) => {
            limiter(req, res, () => {
              resolve('passed');
            });
            if (res.status.mock.calls.length > 0) {
              resolve('blocked');
            }
          })
        );
      }

      // Should have some passed and some blocked
      return Promise.all(promises).then((results) => {
        const passed = results.filter((r) => r === 'passed').length;
        const blocked = results.filter((r) => r === 'blocked').length;
        
        expect(passed).toBeLessThanOrEqual(5);
        expect(blocked).toBeGreaterThan(0);
      });
    });
  });
});
