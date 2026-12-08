/**
 * Custom Error Classes
 * Structured error types for consistent error handling throughout the application
 * Requirements: 20.3, 20.8, 20.10
 */

/**
 * Base application error class
 */
export class AppError extends Error {
  constructor(message, statusCode, code, details = null) {
    super(message);
    this.name = this.constructor.name;
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
    this.isOperational = true; // Operational errors are expected and handled
    Error.captureStackTrace(this, this.constructor);
  }

  toJSON() {
    return {
      error: {
        code: this.code,
        message: this.message,
        ...(this.details && { details: this.details })
      }
    };
  }
}

/**
 * Validation Error (400)
 * Used when request input fails validation
 */
export class ValidationError extends AppError {
  constructor(message = 'Nevažeći unos podataka', details = null) {
    super(message, 400, 'VALIDATION_ERROR', details);
  }
}

/**
 * Authentication Error (401)
 * Used when authentication fails or token is invalid
 */
export class AuthenticationError extends AppError {
  constructor(message = 'Nevažeći token za autentifikaciju') {
    super(message, 401, 'AUTHENTICATION_ERROR');
  }
}

/**
 * Authorization Error (403)
 * Used when user doesn't have permission for requested action
 */
export class AuthorizationError extends AppError {
  constructor(message = 'Nemate dozvolu za ovu akciju') {
    super(message, 403, 'AUTHORIZATION_ERROR');
  }
}

/**
 * Not Found Error (404)
 * Used when requested resource doesn't exist
 */
export class NotFoundError extends AppError {
  constructor(resource = 'Resurs', message = null) {
    const defaultMessage = `${resource} nije pronađen`;
    super(message || defaultMessage, 404, 'NOT_FOUND');
  }
}

/**
 * Conflict Error (409)
 * Used when there's a conflict with existing resource (e.g., duplicate)
 */
export class ConflictError extends AppError {
  constructor(message = 'Resurs već postoji') {
    super(message, 409, 'CONFLICT');
  }
}

/**
 * Database Error (500)
 * Used when database operation fails
 */
export class DatabaseError extends AppError {
  constructor(message = 'Greška u radu s bazom podataka', originalError = null) {
    super(message, 500, 'DATABASE_ERROR');
    this.originalError = originalError;
  }
}

/**
 * External Service Error (503)
 * Used when external API/service fails
 */
export class ExternalServiceError extends AppError {
  constructor(serviceName, message = null) {
    const defaultMessage = `${serviceName} usluga trenutno nije dostupna`;
    super(message || defaultMessage, 503, 'EXTERNAL_SERVICE_ERROR');
    this.serviceName = serviceName;
  }
}

/**
 * Internal Server Error (500)
 * Generic server error for unexpected conditions
 */
export class InternalServerError extends AppError {
  constructor(message = 'Greška na poslužitelju') {
    super(message, 500, 'INTERNAL_ERROR');
  }
}

/**
 * Rate Limit Error (429)
 * Used when user exceeds rate limits
 */
export class RateLimitError extends AppError {
  constructor(message = 'Premašili ste ograničenje broja zahtjeva. Pokušajte ponovno kasnije.') {
    super(message, 429, 'RATE_LIMIT_ERROR');
  }
}

/**
 * Bad Request Error (400)
 * Generic client error for malformed requests
 */
export class BadRequestError extends AppError {
  constructor(message = 'Neispravan zahtjev') {
    super(message, 400, 'BAD_REQUEST');
  }
}

/**
 * Helper function to determine if error is operational
 * @param {Error} error - Error to check
 * @returns {boolean} - True if operational error
 */
export function isOperationalError(error) {
  if (error instanceof AppError) {
    return error.isOperational;
  }
  return false;
}

/**
 * Helper function to create error from database error
 * Maps PostgreSQL error codes to appropriate AppError subclasses
 * @param {Error} dbError - Database error
 * @returns {AppError} - Mapped application error
 */
export function mapDatabaseError(dbError) {
  // PostgreSQL error codes
  switch (dbError.code) {
    case '23505': // unique_violation
      return new ConflictError('Resurs već postoji');
    
    case '23503': // foreign_key_violation
      return new ValidationError('Nevažeća referenca na povezani resurs');
    
    case '23502': // not_null_violation
      return new ValidationError('Potrebno polje nedostaje');
    
    case '22P02': // invalid_text_representation
      return new ValidationError('Nevažeći format podataka');
    
    case '23514': // check_violation
      return new ValidationError('Vrijednost ne zadovoljava ograničenja');
    
    case '42P01': // undefined_table
    case '42703': // undefined_column
      return new DatabaseError('Greška u konfiguraciji baze podataka', dbError);
    
    default:
      return new DatabaseError('Greška u radu s bazom podataka', dbError);
  }
}

export default {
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
};
