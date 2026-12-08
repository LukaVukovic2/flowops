/**
 * Error Handler Middleware Tests
 * Tests comprehensive backend error handling
 * Requirements: 20.3, 20.4, 20.7, 20.8, 20.10
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { errorHandler, asyncHandler, notFoundHandler } from './errorHandler.js';
import {
  AppError,
  ValidationError,
  AuthenticationError,
  AuthorizationError,
  NotFoundError,
  ConflictError,
  DatabaseError,
  ExternalServiceError,
  InternalServerError,
  RateLimitError,
  BadRequestError
} from '../utils/errors.js';
import logger from '../utils/logger.js';

// Mock logger
vi.mock('../utils/logger.js', () => ({
  default: {
    error: vi.fn(),
    warn: vi.fn(),
    info: vi.fn(),
    debug: vi.fn()
  }
}));

describe('errorHandler middleware', () => {
  let req, res, next;

  beforeEach(() => {
    req = {
      path: '/api/v1/test',
      method: 'GET',
      user: { userId: 'test-user-id' },
      ip: '127.0.0.1'
    };
    res = {
      status: vi.fn().mockReturnThis(),
      json: vi.fn().mockReturnThis(),
      headersSent: false
    };
    next = vi.fn();
    vi.clearAllMocks();
  });

  describe('AppError handling', () => {
    it('should handle AppError with correct status and message', () => {
      const error = new AppError('Testna poruka', 400, 'TEST_ERROR');
      
      errorHandler(error, req, res, next);
      
      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        error: {
          code: 'TEST_ERROR',
          message: 'Testna poruka'
        }
      });
    });

    it('should include error details when present', () => {
      const details = { field: 'email', message: 'Nevažeća email adresa' };
      const error = new AppError('Greška validacije', 400, 'VALIDATION_ERROR', details);
      
      errorHandler(error, req, res, next);
      
      expect(res.json).toHaveBeenCalledWith({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Greška validacije',
          details
        }
      });
    });
  });

  describe('ValidationError handling', () => {
    it('should handle ValidationError correctly', () => {
      const error = new ValidationError('Nevažeći unos podataka');
      
      errorHandler(error, req, res, next);
      
      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Nevažeći unos podataka'
        }
      });
    });

    it('should handle express-validator errors', () => {
      const error = {
        name: 'ValidationError',
        type: 'validation',
        errors: [
          { path: 'email', msg: 'Invalid email' },
          { path: 'password', msg: 'Password is required' }
        ]
      };
      
      errorHandler(error, req, res, next);
      
      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          error: expect.objectContaining({
            code: 'VALIDATION_ERROR',
            message: 'Nevažeći unos podataka'
          })
        })
      );
    });
  });

  describe('AuthenticationError handling', () => {
    it('should handle JsonWebTokenError', () => {
      const error = new Error('invalid signature');
      error.name = 'JsonWebTokenError';
      
      errorHandler(error, req, res, next);
      
      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({
        error: {
          code: 'AUTHENTICATION_ERROR',
          message: 'Nevažeći token za autentifikaciju'
        }
      });
    });

    it('should handle TokenExpiredError', () => {
      const error = new Error('jwt expired');
      error.name = 'TokenExpiredError';
      
      errorHandler(error, req, res, next);
      
      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({
        error: {
          code: 'AUTHENTICATION_ERROR',
          message: 'Token je istekao. Molimo prijavite se ponovno.'
        }
      });
    });

    it('should handle AuthenticationError class', () => {
      const error = new AuthenticationError();
      
      errorHandler(error, req, res, next);
      
      expect(res.status).toHaveBeenCalledWith(401);
    });
  });

  describe('AuthorizationError handling', () => {
    it('should handle 403 status errors', () => {
      const error = new Error('Forbidden');
      error.status = 403;
      
      errorHandler(error, req, res, next);
      
      expect(res.status).toHaveBeenCalledWith(403);
      expect(res.json).toHaveBeenCalledWith({
        error: {
          code: 'AUTHORIZATION_ERROR',
          message: 'Nemate dozvolu za ovu akciju'
        }
      });
    });

    it('should handle AuthorizationError class', () => {
      const error = new AuthorizationError('Nemate pristup ovom resursu');
      
      errorHandler(error, req, res, next);
      
      expect(res.status).toHaveBeenCalledWith(403);
      expect(res.json).toHaveBeenCalledWith({
        error: {
          code: 'AUTHORIZATION_ERROR',
          message: 'Nemate pristup ovom resursu'
        }
      });
    });
  });

  describe('NotFoundError handling', () => {
    it('should handle 404 status errors', () => {
      const error = new Error('Not found');
      error.status = 404;
      
      errorHandler(error, req, res, next);
      
      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        error: {
          code: 'NOT_FOUND',
          message: 'Resurs nije pronađen'
        }
      });
    });

    it('should handle NotFoundError class with resource name', () => {
      const error = new NotFoundError('Tiket');
      
      errorHandler(error, req, res, next);
      
      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        error: {
          code: 'NOT_FOUND',
          message: 'Tiket nije pronađen'
        }
      });
    });
  });

  describe('ConflictError handling', () => {
    it('should handle 409 status errors', () => {
      const error = new Error('Conflict');
      error.status = 409;
      
      errorHandler(error, req, res, next);
      
      expect(res.status).toHaveBeenCalledWith(409);
      expect(res.json).toHaveBeenCalledWith({
        error: {
          code: 'CONFLICT',
          message: 'Resurs već postoji'
        }
      });
    });

    it('should handle ConflictError class', () => {
      const error = new ConflictError('Email adresa već postoji');
      
      errorHandler(error, req, res, next);
      
      expect(res.status).toHaveBeenCalledWith(409);
    });
  });

  describe('Database error handling', () => {
    it('should handle PostgreSQL unique violation (23505)', () => {
      const error = new Error('duplicate key value');
      error.code = '23505';
      
      errorHandler(error, req, res, next);
      
      expect(res.status).toHaveBeenCalledWith(409);
      expect(res.json).toHaveBeenCalledWith({
        error: {
          code: 'CONFLICT',
          message: 'Resurs već postoji'
        }
      });
    });

    it('should handle PostgreSQL foreign key violation (23503)', () => {
      const error = new Error('foreign key constraint');
      error.code = '23503';
      
      errorHandler(error, req, res, next);
      
      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Nevažeća referenca na povezani resurs'
        }
      });
    });

    it('should handle PostgreSQL not null violation (23502)', () => {
      const error = new Error('not null constraint');
      error.code = '23502';
      
      errorHandler(error, req, res, next);
      
      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Potrebno polje nedostaje'
        }
      });
    });

    it('should handle PostgreSQL check violation (23514)', () => {
      const error = new Error('check constraint');
      error.code = '23514';
      
      errorHandler(error, req, res, next);
      
      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Vrijednost ne zadovoljava ograničenja'
        }
      });
    });

    it('should handle generic database errors', () => {
      const error = new Error('database error');
      error.code = '42P01'; // undefined table
      
      errorHandler(error, req, res, next);
      
      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        error: {
          code: 'DATABASE_ERROR',
          message: 'Greška u konfiguraciji baze podataka'
        }
      });
    });
  });

  describe('Generic error handling', () => {
    it('should handle unknown errors with generic message', () => {
      const error = new Error('Something went wrong');
      
      errorHandler(error, req, res, next);
      
      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Greška na poslužitelju'
        }
      });
    });

    it('should not expose stack traces to clients (Requirement 20.7)', () => {
      const error = new Error('Internal error with stack trace');
      error.stack = 'Error: Internal error\n  at function1\n  at function2';
      
      errorHandler(error, req, res, next);
      
      const jsonCall = res.json.mock.calls[0][0];
      expect(jsonCall).not.toHaveProperty('stack');
      expect(jsonCall.error).not.toHaveProperty('stack');
    });
  });

  describe('Logging behavior (Requirement 20.10)', () => {
    it('should log server errors (5xx) as errors', () => {
      const error = new InternalServerError();
      
      errorHandler(error, req, res, next);
      
      expect(logger.error).toHaveBeenCalled();
    });

    it('should log client errors (4xx) as warnings', () => {
      const error = new ValidationError();
      
      errorHandler(error, req, res, next);
      
      expect(logger.warn).toHaveBeenCalled();
    });

    it('should include error details in logs', () => {
      const error = new NotFoundError('Tiket');
      
      errorHandler(error, req, res, next);
      
      expect(logger.warn).toHaveBeenCalledWith(
        'Client error:',
        expect.objectContaining({
          name: 'NotFoundError',
          message: 'Tiket nije pronađen',
          statusCode: 404,
          path: '/api/v1/test',
          method: 'GET',
          userId: 'test-user-id'
        })
      );
    });
  });

  describe('Response headers check', () => {
    it('should delegate to default handler if headers already sent', () => {
      res.headersSent = true;
      const error = new Error('Test error');
      
      errorHandler(error, req, res, next);
      
      expect(next).toHaveBeenCalledWith(error);
      expect(res.status).not.toHaveBeenCalled();
      expect(res.json).not.toHaveBeenCalled();
    });
  });

  describe('Client vs Server error distinction (Requirement 20.8)', () => {
    it('should distinguish 4xx client errors from 5xx server errors', () => {
      // Test 4xx
      const clientError = new ValidationError();
      errorHandler(clientError, req, res, next);
      expect(logger.warn).toHaveBeenCalled();
      vi.clearAllMocks();

      // Test 5xx
      const serverError = new DatabaseError();
      errorHandler(serverError, req, res, next);
      expect(logger.error).toHaveBeenCalled();
    });
  });
});

describe('asyncHandler wrapper', () => {
  it('should catch and forward async errors to error handler', async () => {
    const error = new Error('Async error');
    const asyncFn = vi.fn().mockRejectedValue(error);
    const wrappedFn = asyncHandler(asyncFn);
    
    const req = {};
    const res = {};
    const next = vi.fn();
    
    await wrappedFn(req, res, next);
    
    expect(next).toHaveBeenCalledWith(error);
  });

  it('should pass through successful async operations', async () => {
    const asyncFn = vi.fn().mockResolvedValue('success');
    const wrappedFn = asyncHandler(asyncFn);
    
    const req = {};
    const res = { json: vi.fn() };
    const next = vi.fn();
    
    await wrappedFn(req, res, next);
    
    expect(asyncFn).toHaveBeenCalled();
    expect(next).not.toHaveBeenCalled();
  });

  it('should handle AppError subclasses correctly', async () => {
    const error = new NotFoundError('Tiket');
    const asyncFn = vi.fn().mockRejectedValue(error);
    const wrappedFn = asyncHandler(asyncFn);
    
    const req = {};
    const res = {};
    const next = vi.fn();
    
    await wrappedFn(req, res, next);
    
    expect(next).toHaveBeenCalledWith(error);
  });
});

describe('notFoundHandler', () => {
  it('should create NotFoundError with request path', () => {
    const req = { originalUrl: '/api/v1/nonexistent' };
    const res = {};
    const next = vi.fn();
    
    notFoundHandler(req, res, next);
    
    expect(next).toHaveBeenCalledWith(
      expect.objectContaining({
        message: 'Ruta /api/v1/nonexistent nije pronađena',
        statusCode: 404,
        code: 'NOT_FOUND'
      })
    );
  });
});
