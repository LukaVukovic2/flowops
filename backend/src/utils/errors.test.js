/**
 * Error Classes Tests
 * Tests for custom error types
 * Requirements: 20.3, 20.8
 */

import { describe, it, expect } from 'vitest';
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
  BadRequestError,
  isOperationalError,
  mapDatabaseError
} from './errors.js';

describe('AppError', () => {
  it('should create error with all properties', () => {
    const error = new AppError('Test message', 400, 'TEST_CODE', { detail: 'extra' });
    
    expect(error).toBeInstanceOf(Error);
    expect(error).toBeInstanceOf(AppError);
    expect(error.message).toBe('Test message');
    expect(error.statusCode).toBe(400);
    expect(error.code).toBe('TEST_CODE');
    expect(error.details).toEqual({ detail: 'extra' });
    expect(error.isOperational).toBe(true);
    expect(error.name).toBe('AppError');
  });

  it('should format as JSON correctly', () => {
    const error = new AppError('Test message', 400, 'TEST_CODE', { field: 'email' });
    
    const json = error.toJSON();
    
    expect(json).toEqual({
      error: {
        code: 'TEST_CODE',
        message: 'Test message',
        details: { field: 'email' }
      }
    });
  });

  it('should format as JSON without details when not provided', () => {
    const error = new AppError('Test message', 400, 'TEST_CODE');
    
    const json = error.toJSON();
    
    expect(json).toEqual({
      error: {
        code: 'TEST_CODE',
        message: 'Test message'
      }
    });
  });

  it('should have stack trace', () => {
    const error = new AppError('Test', 400, 'TEST');
    
    expect(error.stack).toBeDefined();
    expect(error.stack).toContain('AppError');
  });
});

describe('ValidationError', () => {
  it('should create validation error with defaults', () => {
    const error = new ValidationError();
    
    expect(error.message).toBe('Nevažeći unos podataka');
    expect(error.statusCode).toBe(400);
    expect(error.code).toBe('VALIDATION_ERROR');
    expect(error.isOperational).toBe(true);
  });

  it('should create validation error with custom message and details', () => {
    const details = [
      { field: 'email', message: 'Nevažeća email adresa' },
      { field: 'password', message: 'Lozinka je obavezna' }
    ];
    const error = new ValidationError('Greška validacije', details);
    
    expect(error.message).toBe('Greška validacije');
    expect(error.details).toEqual(details);
  });
});

describe('AuthenticationError', () => {
  it('should create authentication error with defaults', () => {
    const error = new AuthenticationError();
    
    expect(error.message).toBe('Nevažeći token za autentifikaciju');
    expect(error.statusCode).toBe(401);
    expect(error.code).toBe('AUTHENTICATION_ERROR');
  });

  it('should create authentication error with custom message', () => {
    const error = new AuthenticationError('Token je istekao');
    
    expect(error.message).toBe('Token je istekao');
    expect(error.statusCode).toBe(401);
  });
});

describe('AuthorizationError', () => {
  it('should create authorization error with defaults', () => {
    const error = new AuthorizationError();
    
    expect(error.message).toBe('Nemate dozvolu za ovu akciju');
    expect(error.statusCode).toBe(403);
    expect(error.code).toBe('AUTHORIZATION_ERROR');
  });

  it('should create authorization error with custom message', () => {
    const error = new AuthorizationError('Nemate pristup ovom resursu');
    
    expect(error.message).toBe('Nemate pristup ovom resursu');
  });
});

describe('NotFoundError', () => {
  it('should create not found error with resource name', () => {
    const error = new NotFoundError('Tiket');
    
    expect(error.message).toBe('Tiket nije pronađen');
    expect(error.statusCode).toBe(404);
    expect(error.code).toBe('NOT_FOUND');
  });

  it('should create not found error with custom message', () => {
    const error = new NotFoundError('Resurs', 'Traženi resurs ne postoji');
    
    expect(error.message).toBe('Traženi resurs ne postoji');
  });

  it('should create not found error with default resource', () => {
    const error = new NotFoundError();
    
    expect(error.message).toBe('Resurs nije pronađen');
  });
});

describe('ConflictError', () => {
  it('should create conflict error with defaults', () => {
    const error = new ConflictError();
    
    expect(error.message).toBe('Resurs već postoji');
    expect(error.statusCode).toBe(409);
    expect(error.code).toBe('CONFLICT');
  });

  it('should create conflict error with custom message', () => {
    const error = new ConflictError('Email adresa već postoji');
    
    expect(error.message).toBe('Email adresa već postoji');
  });
});

describe('DatabaseError', () => {
  it('should create database error with defaults', () => {
    const error = new DatabaseError();
    
    expect(error.message).toBe('Greška u radu s bazom podataka');
    expect(error.statusCode).toBe(500);
    expect(error.code).toBe('DATABASE_ERROR');
  });

  it('should store original error', () => {
    const originalError = new Error('Connection failed');
    const error = new DatabaseError('Database connection failed', originalError);
    
    expect(error.message).toBe('Database connection failed');
    expect(error.originalError).toBe(originalError);
  });
});

describe('ExternalServiceError', () => {
  it('should create external service error with service name', () => {
    const error = new ExternalServiceError('GitHub Status API');
    
    expect(error.message).toBe('GitHub Status API usluga trenutno nije dostupna');
    expect(error.statusCode).toBe(503);
    expect(error.code).toBe('EXTERNAL_SERVICE_ERROR');
    expect(error.serviceName).toBe('GitHub Status API');
  });

  it('should create external service error with custom message', () => {
    const error = new ExternalServiceError('API', 'Usluga ne odgovara');
    
    expect(error.message).toBe('Usluga ne odgovara');
    expect(error.serviceName).toBe('API');
  });
});

describe('InternalServerError', () => {
  it('should create internal server error with defaults', () => {
    const error = new InternalServerError();
    
    expect(error.message).toBe('Greška na poslužitelju');
    expect(error.statusCode).toBe(500);
    expect(error.code).toBe('INTERNAL_ERROR');
  });

  it('should create internal server error with custom message', () => {
    const error = new InternalServerError('Neočekivana greška');
    
    expect(error.message).toBe('Neočekivana greška');
  });
});

describe('RateLimitError', () => {
  it('should create rate limit error with defaults', () => {
    const error = new RateLimitError();
    
    expect(error.message).toBe('Premašili ste ograničenje broja zahtjeva. Pokušajte ponovno kasnije.');
    expect(error.statusCode).toBe(429);
    expect(error.code).toBe('RATE_LIMIT_ERROR');
  });

  it('should create rate limit error with custom message', () => {
    const error = new RateLimitError('Previše zahtjeva');
    
    expect(error.message).toBe('Previše zahtjeva');
  });
});

describe('BadRequestError', () => {
  it('should create bad request error with defaults', () => {
    const error = new BadRequestError();
    
    expect(error.message).toBe('Neispravan zahtjev');
    expect(error.statusCode).toBe(400);
    expect(error.code).toBe('BAD_REQUEST');
  });

  it('should create bad request error with custom message', () => {
    const error = new BadRequestError('Nevažeći format zahtjeva');
    
    expect(error.message).toBe('Nevažeći format zahtjeva');
  });
});

describe('isOperationalError', () => {
  it('should return true for AppError subclasses', () => {
    expect(isOperationalError(new ValidationError())).toBe(true);
    expect(isOperationalError(new AuthenticationError())).toBe(true);
    expect(isOperationalError(new NotFoundError())).toBe(true);
    expect(isOperationalError(new DatabaseError())).toBe(true);
  });

  it('should return false for generic Error', () => {
    expect(isOperationalError(new Error('Generic error'))).toBe(false);
  });

  it('should return false for non-Error objects', () => {
    expect(isOperationalError({ message: 'Not an error' })).toBe(false);
    expect(isOperationalError('string')).toBe(false);
    expect(isOperationalError(null)).toBe(false);
  });
});

describe('mapDatabaseError', () => {
  it('should map PostgreSQL unique violation (23505) to ConflictError', () => {
    const dbError = { code: '23505', message: 'duplicate key value' };
    const error = mapDatabaseError(dbError);
    
    expect(error).toBeInstanceOf(ConflictError);
    expect(error.message).toBe('Resurs već postoji');
    expect(error.statusCode).toBe(409);
  });

  it('should map PostgreSQL foreign key violation (23503) to ValidationError', () => {
    const dbError = { code: '23503', message: 'foreign key violation' };
    const error = mapDatabaseError(dbError);
    
    expect(error).toBeInstanceOf(ValidationError);
    expect(error.message).toBe('Nevažeća referenca na povezani resurs');
  });

  it('should map PostgreSQL not null violation (23502) to ValidationError', () => {
    const dbError = { code: '23502', message: 'not null violation' };
    const error = mapDatabaseError(dbError);
    
    expect(error).toBeInstanceOf(ValidationError);
    expect(error.message).toBe('Potrebno polje nedostaje');
  });

  it('should map PostgreSQL invalid text representation (22P02) to ValidationError', () => {
    const dbError = { code: '22P02', message: 'invalid input syntax' };
    const error = mapDatabaseError(dbError);
    
    expect(error).toBeInstanceOf(ValidationError);
    expect(error.message).toBe('Nevažeći format podataka');
  });

  it('should map PostgreSQL check violation (23514) to ValidationError', () => {
    const dbError = { code: '23514', message: 'check constraint violation' };
    const error = mapDatabaseError(dbError);
    
    expect(error).toBeInstanceOf(ValidationError);
    expect(error.message).toBe('Vrijednost ne zadovoljava ograničenja');
  });

  it('should map PostgreSQL undefined table (42P01) to DatabaseError', () => {
    const dbError = { code: '42P01', message: 'relation does not exist' };
    const error = mapDatabaseError(dbError);
    
    expect(error).toBeInstanceOf(DatabaseError);
    expect(error.message).toBe('Greška u konfiguraciji baze podataka');
  });

  it('should map PostgreSQL undefined column (42703) to DatabaseError', () => {
    const dbError = { code: '42703', message: 'column does not exist' };
    const error = mapDatabaseError(dbError);
    
    expect(error).toBeInstanceOf(DatabaseError);
    expect(error.message).toBe('Greška u konfiguraciji baze podataka');
  });

  it('should map unknown database errors to generic DatabaseError', () => {
    const dbError = { code: 'UNKNOWN', message: 'unknown error' };
    const error = mapDatabaseError(dbError);
    
    expect(error).toBeInstanceOf(DatabaseError);
    expect(error.message).toBe('Greška u radu s bazom podataka');
  });
});

describe('Error inheritance', () => {
  it('should maintain proper inheritance chain', () => {
    const error = new ValidationError();
    
    expect(error instanceof ValidationError).toBe(true);
    expect(error instanceof AppError).toBe(true);
    expect(error instanceof Error).toBe(true);
  });

  it('should have correct name property', () => {
    expect(new ValidationError().name).toBe('ValidationError');
    expect(new AuthenticationError().name).toBe('AuthenticationError');
    expect(new NotFoundError().name).toBe('NotFoundError');
    expect(new DatabaseError().name).toBe('DatabaseError');
  });
});

describe('Croatian error messages (Requirement 20.1, 20.2)', () => {
  it('should have all error messages in Croatian', () => {
    const errors = [
      new ValidationError(),
      new AuthenticationError(),
      new AuthorizationError(),
      new NotFoundError(),
      new ConflictError(),
      new DatabaseError(),
      new InternalServerError(),
      new RateLimitError(),
      new BadRequestError()
    ];
    
    errors.forEach(error => {
      // Check that messages don't contain common English error words
      const englishWords = ['invalid', 'error', 'not found', 'unauthorized', 'forbidden'];
      const hasEnglish = englishWords.some(word => 
        error.message.toLowerCase().includes(word)
      );
      expect(hasEnglish).toBe(false);
    });
  });
});
