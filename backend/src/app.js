/**
 * Express Application Setup
 * Configures Express app with middleware and routes
 */

import express from 'express';
import cors from 'cors';
import compression from 'compression';
import dotenv from 'dotenv';
import { errorHandler } from './middleware/errorHandler.js';
import { apiRateLimiter } from './middleware/rateLimiter.js';
import {
  configureHelmet,
  enforceHTTPS,
  sanitizeInput,
  validateInputLength,
  preventParameterPollution
} from './middleware/security.js';
import logger from './utils/logger.js';
import { performanceMiddleware, getMetrics } from './utils/performance.js';

// Load environment variables
dotenv.config();

// Create Express application
const app = express();

// Security headers (Helmet)
// Implements requirement 11.4 - Security best practices
app.use(configureHelmet());

// HTTPS enforcement in production
// Implements requirement 11.4 - Enforce HTTPS
app.use(enforceHTTPS);

// Response compression for better performance
// Compresses responses for clients that support it (gzip, deflate)
// This reduces bandwidth usage and improves response times
app.use(compression({
  // Only compress responses larger than 1KB
  threshold: 1024,
  // Compression level (0-9, where 6 is default and balanced)
  level: 6,
  // Filter function to determine what to compress
  filter: (req, res) => {
    if (req.headers['x-no-compression']) {
      return false;
    }
    return compression.filter(req, res);
  }
}));

// CORS Configuration
const corsOptions = {
  origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  credentials: true,
  optionsSuccessStatus: 200
};

app.use(cors(corsOptions));

// Body parser middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Performance monitoring middleware
// Requirement 36.2: Track request performance
app.use(performanceMiddleware);

// Input validation and sanitization
// Implements requirement 11.1 - Validate all input
// Implements requirement 11.3 - Sanitize to prevent XSS
app.use(validateInputLength());
app.use(sanitizeInput);
app.use(preventParameterPollution);

// Request logging middleware (development only)
if (process.env.NODE_ENV === 'development') {
  app.use((req, res, next) => {
    logger.debug(`${req.method} ${req.path}`, {
      query: req.query,
      body: req.body && Object.keys(req.body).length > 0 ? '(has body)' : undefined
    });
    next();
  });
}

// Rate limiting for API routes
// Implements requirement 11.6 - Rate limiting to prevent brute force
app.use('/api/v1', apiRateLimiter);

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development'
  });
});

// Performance metrics endpoint (for monitoring and debugging)
// Requirement 36.2: Performance monitoring
app.get('/metrics', (req, res) => {
  const metrics = getMetrics();
  res.json({
    timestamp: new Date().toISOString(),
    ...metrics
  });
});

// API version info
app.get('/api/v1', (req, res) => {
  res.json({
    name: 'FlowOps API',
    version: '1.0.0',
    description: 'IT Operations and Workflow Automation Platform API',
    endpoints: {
      auth: '/api/v1/auth',
      tickets: '/api/v1/tickets',
      announcements: '/api/v1/announcements',
      assets: '/api/v1/assets',
      workflows: '/api/v1/workflows',
      users: '/api/v1/users',
      dashboard: '/api/v1/dashboard',
      external: '/api/v1/external',
      auditLogs: '/api/v1/audit-logs'
    }
  });
});

// API Routes
import { authRoutes, ticketRoutes, announcementRoutes, usersRoutes, dashboardRoutes, assetsRoutes, workflowRoutes, externalRoutes, auditRoutes, uploadRoutes } from './routes/index.js';

// Authentication routes
app.use('/api/v1/auth', authRoutes);

// Upload routes
app.use('/api/v1/upload', uploadRoutes);

// Ticket routes
app.use('/api/v1/tickets', ticketRoutes);

// Announcement routes
app.use('/api/v1/announcements', announcementRoutes);

// User management routes (Administrator only)
app.use('/api/v1/users', usersRoutes);

// Dashboard routes
app.use('/api/v1/dashboard', dashboardRoutes);

// Asset routes
app.use('/api/v1/assets', assetsRoutes);

// Workflow routes (Administrator only)
app.use('/api/v1/workflows', workflowRoutes);

// External service routes (AI chatbot)
app.use('/api/v1/ai', externalRoutes);

// Audit log routes (Administrator only)
app.use('/api/v1/audit-logs', auditRoutes);

// 404 handler for undefined routes
app.use((req, res, next) => {
  res.status(404).json({
    error: {
      code: 'NOT_FOUND',
      message: 'Endpoint nije pronađen'
    }
  });
});

// Global error handler (must be last)
app.use(errorHandler);

export default app;
