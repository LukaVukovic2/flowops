/**
 * Performance Monitoring Utilities
 * Tools for tracking and optimizing backend performance
 * Requirement: 36.2 - Backend performance optimization
 */

import logger from './logger.js';

/**
 * Performance metrics storage
 */
const metrics = {
  queries: [],
  requests: [],
  cacheHits: 0,
  cacheMisses: 0
};

/**
 * Track query performance
 * @param {string} queryName - Name of the query
 * @param {number} duration - Query duration in milliseconds
 * @param {boolean} cached - Whether result was from cache
 */
export function trackQuery(queryName, duration, cached = false) {
  if (cached) {
    metrics.cacheHits++;
  } else {
    metrics.cacheMisses++;
  }

  metrics.queries.push({
    name: queryName,
    duration,
    cached,
    timestamp: Date.now()
  });

  // Keep only last 1000 queries in memory
  if (metrics.queries.length > 1000) {
    metrics.queries.shift();
  }

  // Log slow queries
  if (!cached && duration > 1000) {
    logger.warn(`Slow query: ${queryName} took ${duration}ms`);
  }
}

/**
 * Track HTTP request performance
 * @param {string} method - HTTP method
 * @param {string} path - Request path
 * @param {number} duration - Request duration in milliseconds
 * @param {number} statusCode - HTTP status code
 */
export function trackRequest(method, path, duration, statusCode) {
  metrics.requests.push({
    method,
    path,
    duration,
    statusCode,
    timestamp: Date.now()
  });

  // Keep only last 1000 requests in memory
  if (metrics.requests.length > 1000) {
    metrics.requests.shift();
  }

  // Log slow requests
  if (duration > 2000) {
    logger.warn(`Slow request: ${method} ${path} took ${duration}ms (status: ${statusCode})`);
  }
}

/**
 * Get performance metrics summary
 * @returns {Object} Performance metrics
 */
export function getMetrics() {
  const now = Date.now();
  const last5Minutes = now - 5 * 60 * 1000;

  // Filter recent queries and requests
  const recentQueries = metrics.queries.filter(q => q.timestamp > last5Minutes);
  const recentRequests = metrics.requests.filter(r => r.timestamp > last5Minutes);

  // Calculate averages
  const avgQueryTime = recentQueries.length > 0
    ? recentQueries.reduce((sum, q) => sum + q.duration, 0) / recentQueries.length
    : 0;

  const avgRequestTime = recentRequests.length > 0
    ? recentRequests.reduce((sum, r) => sum + r.duration, 0) / recentRequests.length
    : 0;

  // Calculate cache hit rate
  const totalCacheAttempts = metrics.cacheHits + metrics.cacheMisses;
  const cacheHitRate = totalCacheAttempts > 0
    ? (metrics.cacheHits / totalCacheAttempts) * 100
    : 0;

  // Find slowest queries
  const slowestQueries = [...recentQueries]
    .filter(q => !q.cached)
    .sort((a, b) => b.duration - a.duration)
    .slice(0, 10);

  return {
    summary: {
      totalQueries: recentQueries.length,
      totalRequests: recentRequests.length,
      avgQueryTime: Math.round(avgQueryTime),
      avgRequestTime: Math.round(avgRequestTime),
      cacheHitRate: Math.round(cacheHitRate * 100) / 100,
      cacheHits: metrics.cacheHits,
      cacheMisses: metrics.cacheMisses
    },
    slowestQueries: slowestQueries.map(q => ({
      name: q.name,
      duration: q.duration
    })),
    requestsByStatus: recentRequests.reduce((acc, r) => {
      const statusGroup = `${Math.floor(r.statusCode / 100)}xx`;
      acc[statusGroup] = (acc[statusGroup] || 0) + 1;
      return acc;
    }, {})
  };
}

/**
 * Reset performance metrics
 */
export function resetMetrics() {
  metrics.queries = [];
  metrics.requests = [];
  metrics.cacheHits = 0;
  metrics.cacheMisses = 0;
}

/**
 * Middleware to track request performance
 */
export function performanceMiddleware(req, res, next) {
  const startTime = Date.now();

  // Store original end function
  const originalEnd = res.end;

  // Override end function to track request completion
  res.end = function(...args) {
    const duration = Date.now() - startTime;
    trackRequest(req.method, req.path, duration, res.statusCode);

    // Call original end function
    originalEnd.apply(res, args);
  };

  next();
}

/**
 * Higher-order function to wrap database queries with performance tracking
 * @param {string} queryName - Name of the query for tracking
 * @param {Function} queryFn - Async function that executes the query
 * @returns {Function} Wrapped query function
 */
export function withPerformanceTracking(queryName) {
  return async function(queryFn) {
    const startTime = Date.now();
    try {
      const result = await queryFn();
      const duration = Date.now() - startTime;
      trackQuery(queryName, duration, false);
      return result;
    } catch (error) {
      const duration = Date.now() - startTime;
      trackQuery(queryName, duration, false);
      throw error;
    }
  };
}

export default {
  trackQuery,
  trackRequest,
  getMetrics,
  resetMetrics,
  performanceMiddleware,
  withPerformanceTracking
};
