/**
 * Security Validator Utility
 * Validates security configuration on application startup
 * Implements Requirement 35.3: Security best practices
 */

import logger from './logger.js';

/**
 * Validate required environment variables for security
 * @throws {Error} If critical security configuration is missing
 */
export function validateSecurityConfig() {
  const errors = [];
  const warnings = [];

  // Requirement 11.7: JWT Secret must be configured
  if (!process.env.JWT_SECRET) {
    errors.push('JWT_SECRET environment variable is not set');
  } else if (process.env.JWT_SECRET.length < 32 && process.env.NODE_ENV === 'production') {
    warnings.push('JWT_SECRET should be at least 32 characters in production');
  }

  // Requirement 11.4: HTTPS should be enforced in production
  if (process.env.NODE_ENV === 'production') {
    if (!process.env.FORCE_HTTPS && !process.env.TRUST_PROXY) {
      warnings.push('Consider setting FORCE_HTTPS=true or TRUST_PROXY=true in production');
    }
  }

  // Database configuration
  if (!process.env.SUPABASE_URL) {
    errors.push('SUPABASE_URL environment variable is not set');
  }

  if (!process.env.SUPABASE_SERVICE_KEY) {
    errors.push('SUPABASE_SERVICE_KEY environment variable is not set');
  }

  // CORS configuration
  if (process.env.NODE_ENV === 'production' && !process.env.CORS_ORIGIN) {
    warnings.push('CORS_ORIGIN should be explicitly set in production');
  }

  // JWT expiry configuration
  if (!process.env.JWT_EXPIRY) {
    warnings.push('JWT_EXPIRY not set, using default 24h');
  }

  // Report results
  if (errors.length > 0) {
    logger.error('❌ Security Configuration Errors:');
    errors.forEach(error => logger.error(`  - ${error}`));
    throw new Error('Critical security configuration missing. See errors above.');
  }

  if (warnings.length > 0) {
    logger.warn('⚠️  Security Configuration Warnings:');
    warnings.forEach(warning => logger.warn(`  - ${warning}`));
  }

  logger.info('✅ Security configuration validated');
}

/**
 * Check for common security misconfigurations
 */
export function checkSecurityMisconfigurations() {
  const issues = [];

  // Check if running in production with development settings
  if (process.env.NODE_ENV === 'production') {
    // Check for default JWT secret
    if (process.env.JWT_SECRET === 'your-secret-key-change-this-in-production') {
      issues.push('CRITICAL: Default JWT_SECRET detected in production!');
    }

    // Check for localhost CORS
    if (process.env.CORS_ORIGIN && process.env.CORS_ORIGIN.includes('localhost')) {
      issues.push('WARNING: CORS_ORIGIN set to localhost in production');
    }

    // Check for development database
    if (process.env.SUPABASE_URL && process.env.SUPABASE_URL.includes('localhost')) {
      issues.push('WARNING: Database URL points to localhost in production');
    }
  }

  // Check for sensitive data in logs (development only)
  if (process.env.NODE_ENV === 'development') {
    logger.info('ℹ️  Development mode: Detailed logging enabled');
  }

  if (issues.length > 0) {
    logger.error('🚨 Security Misconfigurations Detected:');
    issues.forEach(issue => {
      if (issue.startsWith('CRITICAL')) {
        logger.error(`  ${issue}`);
      } else {
        logger.warn(`  ${issue}`);
      }
    });

    // Throw error only for critical issues in production
    if (process.env.NODE_ENV === 'production' && 
        issues.some(i => i.startsWith('CRITICAL'))) {
      throw new Error('Critical security misconfiguration detected. Cannot start application.');
    }
  }
}

/**
 * Validate password complexity
 * Requirement 1.3, 11.5: Password complexity requirements
 * @param {string} password - Password to validate
 * @returns {Object} - { isValid: boolean, errors: string[] }
 */
export function validatePasswordComplexity(password) {
  const errors = [];

  if (!password || password.length < 8) {
    errors.push('Lozinka mora imati najmanje 8 znakova');
  }

  if (!/[A-Z]/.test(password)) {
    errors.push('Lozinka mora sadržavati najmanje jedno veliko slovo');
  }

  if (!/[a-z]/.test(password)) {
    errors.push('Lozinka mora sadržavati najmanje jedno malo slovo');
  }

  if (!/[0-9]/.test(password)) {
    errors.push('Lozinka mora sadržavati najmanje jednu znamenku');
  }

  if (!/[@$!%*?&#]/.test(password)) {
    errors.push('Lozinka mora sadržavati najmanje jedan poseban znak (@$!%*?&#)');
  }

  return {
    isValid: errors.length === 0,
    errors
  };
}

/**
 * Sanitize log output to remove sensitive data
 * Prevents accidental logging of passwords, tokens, etc.
 * @param {any} data - Data to sanitize
 * @returns {any} - Sanitized data
 */
export function sanitizeLogData(data) {
  if (typeof data === 'string') {
    return data;
  }

  if (Array.isArray(data)) {
    return data.map(item => sanitizeLogData(item));
  }

  if (data && typeof data === 'object') {
    const sanitized = {};
    const sensitiveFields = [
      'password',
      'password_hash',
      'token',
      'jwt',
      'secret',
      'api_key',
      'apiKey',
      'authorization',
      'cookie'
    ];

    for (const [key, value] of Object.entries(data)) {
      const lowerKey = key.toLowerCase();
      
      if (sensitiveFields.some(field => lowerKey.includes(field))) {
        sanitized[key] = '[REDACTED]';
      } else if (value && typeof value === 'object') {
        sanitized[key] = sanitizeLogData(value);
      } else {
        sanitized[key] = value;
      }
    }

    return sanitized;
  }

  return data;
}

/**
 * Check if a URL is safe to make requests to
 * Prevents SSRF attacks
 * @param {string} url - URL to validate
 * @returns {boolean} - True if URL is safe
 */
export function isSafeUrl(url) {
  try {
    const parsed = new URL(url);

    // Block private IP ranges and localhost
    const hostname = parsed.hostname.toLowerCase();
    
    // Block localhost
    if (hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '::1') {
      return false;
    }

    // Block private IP ranges
    if (hostname.startsWith('192.168.') || 
        hostname.startsWith('10.') || 
        hostname.startsWith('172.16.') ||
        hostname.startsWith('172.17.') ||
        hostname.startsWith('172.18.') ||
        hostname.startsWith('172.19.') ||
        hostname.startsWith('172.2') ||
        hostname.startsWith('172.30.') ||
        hostname.startsWith('172.31.')) {
      return false;
    }

    // Block metadata services
    if (hostname === '169.254.169.254') {
      return false;
    }

    // Only allow http and https protocols
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return false;
    }

    return true;
  } catch (error) {
    // Invalid URL
    return false;
  }
}

/**
 * Generate a secure random string for tokens, secrets, etc.
 * @param {number} length - Length of random string
 * @returns {string} - Random string
 */
export function generateSecureRandom(length = 32) {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*';
  let result = '';
  const randomValues = new Uint8Array(length);
  
  // Use crypto.getRandomValues for secure random generation
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(randomValues);
  } else {
    // Fallback for Node.js
    const nodeCrypto = await import('crypto');
    nodeCrypto.randomFillSync(randomValues);
  }

  for (let i = 0; i < length; i++) {
    result += chars[randomValues[i] % chars.length];
  }

  return result;
}

/**
 * Validate that sensitive data is not being logged
 * Call this in development to catch accidental logging
 * @param {string} message - Log message
 * @param {any} data - Data being logged
 */
export function checkSensitiveDataInLogs(message, data) {
  if (process.env.NODE_ENV === 'production') {
    return; // Skip check in production for performance
  }

  const sensitivePatterns = [
    /password/i,
    /token/i,
    /secret/i,
    /api[_-]?key/i,
    /authorization/i
  ];

  const dataStr = JSON.stringify(data);

  for (const pattern of sensitivePatterns) {
    if (pattern.test(message) || pattern.test(dataStr)) {
      logger.warn(`⚠️  Possible sensitive data in logs: ${message}`);
      logger.warn('   Consider using sanitizeLogData() to redact sensitive fields');
      break;
    }
  }
}

export default {
  validateSecurityConfig,
  checkSecurityMisconfigurations,
  validatePasswordComplexity,
  sanitizeLogData,
  isSafeUrl,
  generateSecureRandom,
  checkSensitiveDataInLogs
};
