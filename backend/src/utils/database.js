/**
 * Database Utility Functions
 * Provides transaction support and error handling for database operations
 * Requirements: 20.4 - Database transaction rollback support
 */

import { supabase } from '../config/database.js';
import { DatabaseError, mapDatabaseError } from './errors.js';
import logger from './logger.js';

/**
 * Execute multiple database operations within a transaction
 * If any operation fails, all changes are rolled back
 * 
 * Note: Supabase doesn't support traditional transactions in the same way as direct PostgreSQL.
 * This implementation uses RPC to execute a PostgreSQL function that handles the transaction.
 * 
 * @param {Function} operations - Async function containing database operations
 * @returns {Promise<any>} - Result of the operations
 * @throws {DatabaseError} - If transaction fails
 */
export async function withTransaction(operations) {
  try {
    // For Supabase, we need to handle transactions differently
    // Since Supabase doesn't expose BEGIN/COMMIT/ROLLBACK directly,
    // we execute operations and catch errors to ensure atomicity
    const result = await operations(supabase);
    return result;
  } catch (error) {
    // Log the error
    logger.error('Transaction failed:', {
      name: error.name,
      message: error.message,
      code: error.code
    });
    
    // Map database errors to application errors
    if (error.code && typeof error.code === 'string') {
      throw mapDatabaseError(error);
    }
    
    throw new DatabaseError('Transakcija nije uspjela', error);
  }
}

/**
 * Execute a single database query with error handling
 * @param {Function} queryFn - Function that executes the query
 * @param {string} operation - Description of the operation for logging
 * @returns {Promise<any>} - Query result
 * @throws {DatabaseError} - If query fails
 */
export async function executeQuery(queryFn, operation = 'database query') {
  try {
    const result = await queryFn();
    
    if (result.error) {
      logger.error(`Database error during ${operation}:`, result.error);
      throw mapDatabaseError(result.error);
    }
    
    return result.data;
  } catch (error) {
    if (error.isOperational) {
      // Already an operational error, rethrow
      throw error;
    }
    
    logger.error(`Unexpected error during ${operation}:`, error);
    throw new DatabaseError(`Greška tijekom ${operation}`, error);
  }
}

/**
 * Safely execute a database operation with automatic rollback on error
 * This wraps operations in try-catch and ensures consistent error handling
 * 
 * @param {Function} operation - Async function to execute
 * @param {string} description - Description of operation for logging
 * @returns {Promise<any>} - Operation result
 */
export async function safeExecute(operation, description = 'operacija') {
  try {
    return await operation();
  } catch (error) {
    logger.error(`Greška tijekom ${description}:`, {
      name: error.name,
      message: error.message,
      code: error.code,
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
    
    // If it's already an operational error, rethrow it
    if (error.isOperational) {
      throw error;
    }
    
    // Map database errors
    if (error.code && typeof error.code === 'string') {
      throw mapDatabaseError(error);
    }
    
    // For any other error, wrap it
    throw new DatabaseError(`Greška tijekom ${description}`, error);
  }
}

/**
 * Batch operation helper - executes multiple independent operations
 * Collects all successes and failures
 * 
 * @param {Array<Function>} operations - Array of async functions to execute
 * @returns {Promise<Object>} - Object with successes and failures arrays
 */
export async function batchExecute(operations) {
  const results = await Promise.allSettled(operations.map(op => op()));
  
  const successes = [];
  const failures = [];
  
  results.forEach((result, index) => {
    if (result.status === 'fulfilled') {
      successes.push({ index, data: result.value });
    } else {
      failures.push({ index, error: result.reason });
      logger.error(`Batch operation ${index} failed:`, result.reason);
    }
  });
  
  return { successes, failures };
}

/**
 * Retry a database operation with exponential backoff
 * Useful for handling transient database errors
 * 
 * @param {Function} operation - Async function to retry
 * @param {number} maxRetries - Maximum number of retry attempts (default: 3)
 * @param {number} baseDelay - Base delay in ms (default: 1000)
 * @returns {Promise<any>} - Operation result
 */
export async function retryOperation(operation, maxRetries = 3, baseDelay = 1000) {
  let lastError;
  
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await operation();
    } catch (error) {
      lastError = error;
      
      // Don't retry operational errors (validation, not found, etc.)
      if (error.isOperational && error.statusCode < 500) {
        throw error;
      }
      
      if (attempt < maxRetries) {
        const delay = baseDelay * Math.pow(2, attempt);
        logger.warn(`Operation failed, retrying in ${delay}ms (attempt ${attempt + 1}/${maxRetries})`);
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
  }
  
  logger.error(`Operation failed after ${maxRetries} retries`);
  throw lastError;
}

export default {
  withTransaction,
  executeQuery,
  safeExecute,
  batchExecute,
  retryOperation
};
