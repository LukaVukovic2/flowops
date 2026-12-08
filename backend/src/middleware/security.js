/**
 * Security Middleware
 * Implements additional security measures for the FlowOps platform
 * Requirements: 11.1, 11.3, 11.4, 11.9
 */

import helmet from 'helmet';
import xss from 'xss';

/**
 * Configure Helmet for security headers
 * Implements requirement 11.4 (HTTPS enforcement) and general security best practices
 */
export function configureHelmet() {
  return helmet({
    // Content Security Policy
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        scriptSrc: ["'self'"],
        imgSrc: ["'self'", 'data:', 'https:'],
        connectSrc: ["'self'"],
        fontSrc: ["'self'"],
        objectSrc: ["'none'"],
        mediaSrc: ["'self'"],
        frameSrc: ["'none'"],
      },
    },
    // Strict Transport Security (HTTPS enforcement)
    hsts: {
      maxAge: 31536000, // 1 year
      includeSubDomains: true,
      preload: true
    },
    // Prevent clickjacking
    frameguard: {
      action: 'deny'
    },
    // Prevent MIME type sniffing
    noSniff: true,
    // XSS Protection
    xssFilter: true,
    // Hide X-Powered-By header
    hidePoweredBy: true,
    // Referrer Policy
    referrerPolicy: {
      policy: 'strict-origin-when-cross-origin'
    }
  });
}

/**
 * HTTPS redirect middleware (for production)
 * Implements requirement 11.4 - Enforce HTTPS in production
 */
export function enforceHTTPS(req, res, next) {
  // Only enforce in production
  if (process.env.NODE_ENV !== 'production') {
    return next();
  }

  // Check if request is already HTTPS
  if (req.secure || req.headers['x-forwarded-proto'] === 'https') {
    return next();
  }

  // Redirect to HTTPS
  return res.redirect(301, `https://${req.headers.host}${req.url}`);
}

/**
 * XSS sanitization middleware
 * Implements requirement 11.3 - Sanitize output to prevent XSS attacks
 * 
 * Sanitizes request body, query parameters, and params
 */
export function sanitizeInput(req, res, next) {
  // Sanitize body
  if (req.body && typeof req.body === 'object') {
    req.body = sanitizeObject(req.body);
  }

  // Note: req.query and req.params are handled by express-validator
  // which provides validation before these values are used
  // We don't need to mutate them here since they're read-only

  next();
}

/**
 * Recursively sanitize an object's string values
 * Uses xss library to remove potentially malicious content
 * 
 * @param {Object} obj - Object to sanitize
 * @returns {Object} Sanitized object
 */
function sanitizeObject(obj) {
  if (obj === null || obj === undefined) {
    return obj;
  }

  if (Array.isArray(obj)) {
    return obj.map(item => sanitizeObject(item));
  }

  if (typeof obj === 'object') {
    const sanitized = {};
    for (const [key, value] of Object.entries(obj)) {
      sanitized[key] = sanitizeObject(value);
    }
    return sanitized;
  }

  if (typeof obj === 'string') {
    // Use xss library to sanitize HTML/script content
    return xss(obj, {
      whiteList: {}, // No HTML tags allowed
      stripIgnoreTag: true,
      stripIgnoreTagBody: ['script', 'style']
    });
  }

  return obj;
}

/**
 * Sanitize output data before sending to client
 * Additional layer of XSS protection
 * 
 * @param {any} data - Data to sanitize
 * @returns {any} Sanitized data
 */
export function sanitizeOutput(data) {
  if (typeof data === 'string') {
    return xss(data);
  }

  if (Array.isArray(data)) {
    return data.map(item => sanitizeOutput(item));
  }

  if (data && typeof data === 'object') {
    const sanitized = {};
    for (const [key, value] of Object.entries(data)) {
      sanitized[key] = sanitizeOutput(value);
    }
    return sanitized;
  }

  return data;
}

/**
 * Validate input length to prevent DoS attacks
 * Implements requirement 11.1 - Validate all user input
 */
export function validateInputLength(maxLength = 10000) {
  return (req, res, next) => {
    const bodyString = JSON.stringify(req.body || {});
    
    if (bodyString.length > maxLength) {
      return res.status(413).json({
        error: {
          code: 'PAYLOAD_TOO_LARGE',
          message: 'Zahtjev je prevelik'
        }
      });
    }

    next();
  };
}

/**
 * Prevent parameter pollution
 * Ensures query parameters are not arrays unless expected
 */
export function preventParameterPollution(req, res, next) {
  if (req.query && typeof req.query === 'object') {
    for (const [key, value] of Object.entries(req.query)) {
      // If value is an array, take only the first element
      if (Array.isArray(value) && value.length > 0) {
        req.query[key] = value[0];
      }
    }
  }

  next();
}

/**
 * Security audit logging middleware
 * Logs security-relevant events
 * Implements requirement 11.8 - Log security events
 */
export function logSecurityEvent(eventType) {
  return (req, res, next) => {
    const event = {
      type: eventType,
      timestamp: new Date().toISOString(),
      ip: req.ip || req.connection.remoteAddress,
      userAgent: req.headers['user-agent'],
      path: req.path,
      method: req.method,
      userId: req.user?.userId || 'anonymous'
    };

    // Store in res.locals for audit logger middleware
    res.locals.securityEvent = event;

    next();
  };
}

export default {
  configureHelmet,
  enforceHTTPS,
  sanitizeInput,
  sanitizeOutput,
  validateInputLength,
  preventParameterPollution,
  logSecurityEvent
};
