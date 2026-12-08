/**
 * Unit tests for security middleware
 * Tests XSS sanitization, HTTPS enforcement, and input validation
 */

import assert from 'assert';
import {
  sanitizeInput,
  sanitizeOutput,
  enforceHTTPS,
  validateInputLength,
  preventParameterPollution
} from './security.js';

describe('Security Middleware', () => {
  describe('sanitizeInput', () => {
    it('should sanitize XSS attempts in request body', () => {
      const req = {
        body: {
          name: '<script>alert("xss")</script>John',
          description: 'Normal text'
        },
        query: {},
        params: {}
      };
      const res = {};
      const next = () => {};

      sanitizeInput(req, res, next);

      assert.ok(!req.body.name.includes('<script>'));
      assert.strictEqual(req.body.description, 'Normal text');
    });

    it('should sanitize nested objects', () => {
      const req = {
        body: {
          user: {
            name: '<img src=x onerror=alert(1)>',
            bio: 'Safe text'
          }
        },
        query: {},
        params: {}
      };
      const res = {};
      const next = () => {};

      sanitizeInput(req, res, next);

      assert.ok(!req.body.user.name.includes('<img'));
      assert.ok(!req.body.user.name.includes('onerror'));
    });

    it('should sanitize arrays', () => {
      const req = {
        body: {
          tags: ['<script>xss</script>tag1', 'normal-tag']
        },
        query: {},
        params: {}
      };
      const res = {};
      const next = () => {};

      sanitizeInput(req, res, next);

      assert.ok(!req.body.tags[0].includes('<script>'));
      assert.strictEqual(req.body.tags[1], 'normal-tag');
    });

    it('should sanitize query parameters', () => {
      const req = {
        body: {},
        query: {
          search: '<script>alert("xss")</script>test'
        },
        params: {}
      };
      const res = {};
      const next = () => {};

      sanitizeInput(req, res, next);

      assert.ok(!req.query.search.includes('<script>'));
    });

    it('should sanitize URL parameters', () => {
      const req = {
        body: {},
        query: {},
        params: {
          id: '<script>xss</script>123'
        }
      };
      const res = {};
      const next = () => {};

      sanitizeInput(req, res, next);

      assert.ok(!req.params.id.includes('<script>'));
    });

    it('should handle null and undefined values', () => {
      const req = {
        body: {
          field1: null,
          field2: undefined,
          field3: 'value'
        },
        query: {},
        params: {}
      };
      const res = {};
      const next = () => {};

      sanitizeInput(req, res, next);

      assert.strictEqual(req.body.field1, null);
      assert.strictEqual(req.body.field2, undefined);
      assert.strictEqual(req.body.field3, 'value');
    });

    it('should preserve numbers and booleans', () => {
      const req = {
        body: {
          count: 42,
          isActive: true,
          rating: 4.5
        },
        query: {},
        params: {}
      };
      const res = {};
      const next = () => {};

      sanitizeInput(req, res, next);

      assert.strictEqual(req.body.count, 42);
      assert.strictEqual(req.body.isActive, true);
      assert.strictEqual(req.body.rating, 4.5);
    });
  });

  describe('sanitizeOutput', () => {
    it('should sanitize string output', () => {
      const data = '<script>alert("xss")</script>Hello';
      const result = sanitizeOutput(data);

      assert.ok(!result.includes('<script>'));
    });

    it('should sanitize object output', () => {
      const data = {
        message: '<img src=x onerror=alert(1)>Test',
        safe: 'Normal text'
      };
      const result = sanitizeOutput(data);

      assert.ok(!result.message.includes('<img'));
      assert.strictEqual(result.safe, 'Normal text');
    });

    it('should sanitize array output', () => {
      const data = ['<script>xss</script>', 'safe'];
      const result = sanitizeOutput(data);

      assert.ok(!result[0].includes('<script>'));
      assert.strictEqual(result[1], 'safe');
    });
  });

  describe('enforceHTTPS', () => {
    it('should allow HTTPS requests in production', () => {
      const originalEnv = process.env.NODE_ENV;
      process.env.NODE_ENV = 'production';

      const req = {
        secure: true,
        headers: {}
      };
      const res = {};
      let nextCalled = false;
      const next = () => { nextCalled = true; };

      enforceHTTPS(req, res, next);

      assert.strictEqual(nextCalled, true);

      process.env.NODE_ENV = originalEnv;
    });

    it('should redirect HTTP to HTTPS in production', () => {
      const originalEnv = process.env.NODE_ENV;
      process.env.NODE_ENV = 'production';

      const req = {
        secure: false,
        headers: {
          host: 'example.com'
        },
        url: '/api/test'
      };
      let redirectUrl = null;
      const res = {
        redirect: (code, url) => {
          redirectUrl = url;
        }
      };
      const next = () => {};

      enforceHTTPS(req, res, next);

      assert.strictEqual(redirectUrl, 'https://example.com/api/test');

      process.env.NODE_ENV = originalEnv;
    });

    it('should allow all requests in development', () => {
      const originalEnv = process.env.NODE_ENV;
      process.env.NODE_ENV = 'development';

      const req = {
        secure: false,
        headers: {}
      };
      const res = {};
      let nextCalled = false;
      const next = () => { nextCalled = true; };

      enforceHTTPS(req, res, next);

      assert.strictEqual(nextCalled, true);

      process.env.NODE_ENV = originalEnv;
    });

    it('should recognize x-forwarded-proto header', () => {
      const originalEnv = process.env.NODE_ENV;
      process.env.NODE_ENV = 'production';

      const req = {
        secure: false,
        headers: {
          'x-forwarded-proto': 'https'
        }
      };
      const res = {};
      let nextCalled = false;
      const next = () => { nextCalled = true; };

      enforceHTTPS(req, res, next);

      assert.strictEqual(nextCalled, true);

      process.env.NODE_ENV = originalEnv;
    });
  });

  describe('validateInputLength', () => {
    it('should allow requests within length limit', () => {
      const middleware = validateInputLength(1000);
      const req = {
        body: {
          message: 'Short message'
        }
      };
      const res = {};
      let nextCalled = false;
      const next = () => { nextCalled = true; };

      middleware(req, res, next);

      assert.strictEqual(nextCalled, true);
    });

    it('should reject requests exceeding length limit', () => {
      const middleware = validateInputLength(50);
      const req = {
        body: {
          message: 'This is a very long message that exceeds the maximum allowed length for testing purposes'
        }
      };
      let statusCode = null;
      let responseData = null;
      const res = {
        status: (code) => {
          statusCode = code;
          return {
            json: (data) => {
              responseData = data;
            }
          };
        }
      };
      const next = () => {};

      middleware(req, res, next);

      assert.strictEqual(statusCode, 413);
      assert.strictEqual(responseData.error.code, 'PAYLOAD_TOO_LARGE');
    });

    it('should use default length limit', () => {
      const middleware = validateInputLength();
      const req = {
        body: {
          message: 'Normal message'
        }
      };
      const res = {};
      let nextCalled = false;
      const next = () => { nextCalled = true; };

      middleware(req, res, next);

      assert.strictEqual(nextCalled, true);
    });
  });

  describe('preventParameterPollution', () => {
    it('should convert array parameters to single values', () => {
      const req = {
        query: {
          status: ['open', 'closed'],
          page: ['1', '2']
        }
      };
      const res = {};
      const next = () => {};

      preventParameterPollution(req, res, next);

      assert.strictEqual(req.query.status, 'open');
      assert.strictEqual(req.query.page, '1');
    });

    it('should preserve single value parameters', () => {
      const req = {
        query: {
          status: 'open',
          page: '1'
        }
      };
      const res = {};
      const next = () => {};

      preventParameterPollution(req, res, next);

      assert.strictEqual(req.query.status, 'open');
      assert.strictEqual(req.query.page, '1');
    });

    it('should handle empty arrays', () => {
      const req = {
        query: {
          status: [],
          page: '1'
        }
      };
      const res = {};
      const next = () => {};

      preventParameterPollution(req, res, next);

      assert.ok(Array.isArray(req.query.status));
      assert.strictEqual(req.query.status.length, 0);
      assert.strictEqual(req.query.page, '1');
    });

    it('should handle missing query object', () => {
      const req = {};
      const res = {};
      let nextCalled = false;
      const next = () => { nextCalled = true; };

      preventParameterPollution(req, res, next);

      assert.strictEqual(nextCalled, true);
    });
  });
});
