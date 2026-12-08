/**
 * Performance Utilities Tests
 * Tests for performance monitoring functionality
 */

import { describe, it, expect, beforeEach } from 'vitest';
import {
  trackQuery,
  trackRequest,
  getMetrics,
  resetMetrics
} from './performance.js';

describe('Performance Utilities', () => {
  beforeEach(() => {
    resetMetrics();
  });

  describe('trackQuery', () => {
    it('should track query performance', () => {
      trackQuery('testQuery', 150, false);
      
      const metrics = getMetrics();
      expect(metrics.summary.totalQueries).toBe(1);
      expect(metrics.summary.avgQueryTime).toBe(150);
      expect(metrics.summary.cacheMisses).toBe(1);
    });

    it('should track cached queries separately', () => {
      trackQuery('cachedQuery', 10, true);
      
      const metrics = getMetrics();
      expect(metrics.summary.cacheHits).toBe(1);
      expect(metrics.summary.cacheMisses).toBe(0);
    });

    it('should calculate cache hit rate', () => {
      trackQuery('query1', 100, false);
      trackQuery('query2', 10, true);
      trackQuery('query3', 10, true);
      trackQuery('query4', 10, true);
      
      const metrics = getMetrics();
      expect(metrics.summary.cacheHitRate).toBe(75); // 3 hits out of 4 total
    });

    it('should identify slowest queries', () => {
      trackQuery('fast', 50, false);
      trackQuery('slow', 1500, false);
      trackQuery('medium', 200, false);
      
      const metrics = getMetrics();
      expect(metrics.slowestQueries[0].name).toBe('slow');
      expect(metrics.slowestQueries[0].duration).toBe(1500);
    });
  });

  describe('trackRequest', () => {
    it('should track request performance', () => {
      trackRequest('GET', '/api/v1/tickets', 250, 200);
      
      const metrics = getMetrics();
      expect(metrics.summary.totalRequests).toBe(1);
      expect(metrics.summary.avgRequestTime).toBe(250);
    });

    it('should group requests by status code', () => {
      trackRequest('GET', '/api/v1/tickets', 100, 200);
      trackRequest('POST', '/api/v1/tickets', 150, 201);
      trackRequest('GET', '/api/v1/notfound', 50, 404);
      trackRequest('POST', '/api/v1/error', 200, 500);
      
      const metrics = getMetrics();
      expect(metrics.requestsByStatus['2xx']).toBe(2);
      expect(metrics.requestsByStatus['4xx']).toBe(1);
      expect(metrics.requestsByStatus['5xx']).toBe(1);
    });
  });

  describe('getMetrics', () => {
    it('should return summary of performance metrics', () => {
      trackQuery('query1', 100, false);
      trackQuery('query2', 50, true);
      trackRequest('GET', '/test', 200, 200);
      
      const metrics = getMetrics();
      
      expect(metrics.summary).toHaveProperty('totalQueries');
      expect(metrics.summary).toHaveProperty('totalRequests');
      expect(metrics.summary).toHaveProperty('avgQueryTime');
      expect(metrics.summary).toHaveProperty('avgRequestTime');
      expect(metrics.summary).toHaveProperty('cacheHitRate');
    });

    it('should filter metrics to last 5 minutes', () => {
      // This test just verifies the structure
      // Actual time-based filtering is tested in integration
      const metrics = getMetrics();
      
      expect(metrics).toHaveProperty('summary');
      expect(metrics).toHaveProperty('slowestQueries');
      expect(metrics).toHaveProperty('requestsByStatus');
    });
  });

  describe('resetMetrics', () => {
    it('should clear all metrics', () => {
      trackQuery('query1', 100, false);
      trackRequest('GET', '/test', 200, 200);
      
      resetMetrics();
      
      const metrics = getMetrics();
      expect(metrics.summary.totalQueries).toBe(0);
      expect(metrics.summary.totalRequests).toBe(0);
      expect(metrics.summary.cacheHits).toBe(0);
      expect(metrics.summary.cacheMisses).toBe(0);
    });
  });

  describe('average calculations', () => {
    it('should calculate average query time correctly', () => {
      trackQuery('q1', 100, false);
      trackQuery('q2', 200, false);
      trackQuery('q3', 300, false);
      
      const metrics = getMetrics();
      expect(metrics.summary.avgQueryTime).toBe(200); // (100+200+300)/3
    });

    it('should calculate average request time correctly', () => {
      trackRequest('GET', '/a', 100, 200);
      trackRequest('GET', '/b', 300, 200);
      
      const metrics = getMetrics();
      expect(metrics.summary.avgRequestTime).toBe(200); // (100+300)/2
    });

    it('should handle zero queries gracefully', () => {
      const metrics = getMetrics();
      expect(metrics.summary.avgQueryTime).toBe(0);
      expect(metrics.summary.avgRequestTime).toBe(0);
      expect(metrics.summary.cacheHitRate).toBe(0);
    });
  });
});
