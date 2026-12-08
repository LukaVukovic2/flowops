/**
 * Error Handler Middleware
 * Global error handling for Express application
 * Returns Croatian error messages to clients
 * Requirements: 20.3, 20.4, 20.7, 20.8, 20.10
 */

import logger from '../utils/logger.js';
import { AppError, isOperationalError, mapDatabaseError } from '../utils/errors.js';

/**
 * Determine if error should be logged with full stack trace
 * @param {Error} error - Error to check
 * @returns {boolean} - True if detailed logging needed
 */
function shouldLogDetailedError(error) {
  // Log full details for non-operational errors and 5xx errors
  return !isOperationalError(error) || (error.statusCode && error.statusCode >= 500);
}

/**
 * Log error with appropriate level and detail
 * Requirement 20.10: Log all errors for debugging and monitoring
 * @param {Error} error - Error to log
 * @param {Object} req - Express request object
 */
function logError(error, req) {
  const errorInfo = {
    name: error.name,
    message: error.message,
    code: error.code || 'UNKNOWN',
    statusCode: error.statusCode || 500,
    path: req.path,
    method: req.method,
    userId: req.user?.userId || 'anonymous',
    ip: req.ip,
    ...(shouldLogDetailedError(error) && { stack: error.stack })
  };

  // Distinguish between client errors (4xx) and server errors (5xx)
  // Requirement 20.8: Distinguish between client and server errors
  if (error.statusCode && error.statusCode >= 500) {
    logger.error('Server error:', errorInfo);
  } else if (error.statusCode && error.statusCode >= 400) {
    logger.warn('Client error:', errorInfo);
  } else {
    logger.error('Unknown error:', errorInfo);
  }
}

/**
 * Main error handler middleware
 * Requirement 20.3: Log error details and return generic message to client
 * Requirement 20.7: Don't expose technical details or stack traces
 */
export function errorHandler(err, req, res, next) {
  // If response already sent, delegate to default Express error handler
  if (res.headersSent) {
    return next(err);
  }

  let error = err;

  // Handle custom AppError instances
  if (error instanceof AppError) {
    logError(error, req);
    return res.status(error.statusCode).json(error.toJSON());
  }

  // Handle validation errors from express-validator
  if (error.name === 'ValidationError' || error.type === 'validation') {
    error = new AppError(
      'Nevažeći unos podataka',
      400,
      'VALIDATION_ERROR',
      error.details || error.errors
    );
    logError(error, req);
    return res.status(error.statusCode).json(error.toJSON());
  }

  // Handle JWT authentication errors
  if (error.name === 'JsonWebTokenError') {
    error = new AppError(
      'Nevažeći token za autentifikaciju',
      401,
      'AUTHENTICATION_ERROR'
    );
    logError(error, req);
    return res.status(error.statusCode).json(error.toJSON());
  }

  if (error.name === 'TokenExpiredError') {
    error = new AppError(
      'Token je istekao. Molimo prijavite se ponovno.',
      401,
      'AUTHENTICATION_ERROR'
    );
    logError(error, req);
    return res.status(error.statusCode).json(error.toJSON());
  }

  // Handle authorization errors
  if (error.name === 'AuthorizationError' || error.status === 403) {
    error = new AppError(
      'Nemate dozvolu za ovu akciju',
      403,
      'AUTHORIZATION_ERROR'
    );
    logError(error, req);
    return res.status(error.statusCode).json(error.toJSON());
  }

  // Handle not found errors
  if (error.status === 404 || error.name === 'NotFoundError') {
    error = new AppError(
      'Resurs nije pronađen',
      404,
      'NOT_FOUND'
    );
    logError(error, req);
    return res.status(error.statusCode).json(error.toJSON());
  }

  // Handle PostgreSQL/database errors
  // Requirement 20.4: Roll back transaction and return error
  if (error.code && typeof error.code === 'string') {
    error = mapDatabaseError(error);
    logError(error, req);
    return res.status(error.statusCode).json(error.toJSON());
  }

  // Handle conflict errors (e.g., duplicate email)
  if (error.status === 409) {
    error = new AppError(
      'Resurs već postoji',
      409,
      'CONFLICT'
    );
    logError(error, req);
    return res.status(error.statusCode).json(error.toJSON());
  }

  // Default server error - don't expose internal details
  // Requirement 20.7: Return generic error messages to avoid information leakage
  logError(error, req);
  
  res.status(error.status || 500).json({
    error: {
      code: 'INTERNAL_ERROR',
      message: 'Greška na poslužitelju'
    }
  });
}

/**
 * Async error wrapper
 * Wraps async route handlers to catch errors and pass to error handler
 * @param {Function} fn - Async route handler
 * @returns {Function} - Wrapped handler
 */
export function asyncHandler(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

/**
 * 404 Not Found handler
 * Should be registered after all other routes
 */
export function notFoundHandler(req, res, next) {
  const error = new AppError(
    `Ruta ${req.originalUrl} nije pronađena`,
    404,
    'NOT_FOUND'
  );
  next(error);
}

export default errorHandler;
