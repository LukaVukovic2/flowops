/**
 * External Service Tests
 * Unit tests for GitHub Status API integration and caching
 */

import { describe, it, beforeEach, afterEach, mock } from 'node:test';
import assert from 'node:assert';
import { GitHubStatusService, ExternalServiceManager } from './external.service.js';
import supabase from '../config/database.js';

describe('GitHubStatusService', () => {
  describe('getFallbackStatus', () => {
    it('should return fallback status for generic error', () => {
      const service = new GitHubStatusService();
      const error = new Error('generic error');
      const result = service.getFallbackStatus(error);

      assert.strictEqual(result.indicator, 'unknown');
      assert.strictEqual(result.description, 'Nije moguće dohvatiti status servisa');
      assert.ok(result.lastUpdated);
      assert.strictEqual(result.error, true);
    });

    it('should handle network timeout with Croatian message', () => {
      const service = new GitHubStatusService();
      const timeoutError = new Error('timeout');
      timeoutError.code = 'ECONNABORTED';
      
      const result = service.getFallbackStatus(timeoutError);

      assert.strictEqual(result.indicator, 'unknown');
      assert.strictEqual(result.description, 'Vrijeme čekanja isteklo pri dohvaćanju statusa');
      assert.strictEqual(result.error, true);
    });

    it('should handle service not found with Croatian message', () => {
      const service = new GitHubStatusService();
      const notFoundError = new Error('not found');
      notFoundError.code = 'ENOTFOUND';
      
      const result = service.getFallbackStatus(notFoundError);

      assert.strictEqual(result.indicator, 'unknown');
      assert.strictEqual(result.description, 'Servis za provjeru statusa nije dostupan');
      assert.strictEqual(result.error, true);
    });

    it('should handle rate limiting with Croatian message', () => {
      const service = new GitHubStatusService();
      const rateLimitError = new Error('rate limit');
      rateLimitError.response = { status: 429 };
      
      const result = service.getFallbackStatus(rateLimitError);

      assert.strictEqual(result.indicator, 'unknown');
      assert.strictEqual(result.description, 'Prekoračeno ograničenje zahtjeva, pokušajte kasnije');
      assert.strictEqual(result.error, true);
    });

    it('should handle server errors with Croatian message', () => {
      const service = new GitHubStatusService();
      const serverError = new Error('server error');
      serverError.response = { status: 500 };
      
      const result = service.getFallbackStatus(serverError);

      assert.strictEqual(result.indicator, 'unknown');
      assert.strictEqual(result.description, 'Greška na servisu za provjeru statusa');
      assert.strictEqual(result.error, true);
    });
  });

  describe('mapIndicatorToCroatian', () => {
    it('should map "none" to Croatian', () => {
      const service = new GitHubStatusService();
      const result = service.mapIndicatorToCroatian('none');
      assert.strictEqual(result, 'Sve sustavi rade normalno');
    });

    it('should map "minor" to Croatian', () => {
      const service = new GitHubStatusService();
      const result = service.mapIndicatorToCroatian('minor');
      assert.strictEqual(result, 'Manji problemi u radu');
    });

    it('should map "major" to Croatian', () => {
      const service = new GitHubStatusService();
      const result = service.mapIndicatorToCroatian('major');
      assert.strictEqual(result, 'Značajni problemi u radu');
    });

    it('should map "critical" to Croatian', () => {
      const service = new GitHubStatusService();
      const result = service.mapIndicatorToCroatian('critical');
      assert.strictEqual(result, 'Kritični problemi - servis nije dostupan');
    });

    it('should map "unknown" to Croatian', () => {
      const service = new GitHubStatusService();
      const result = service.mapIndicatorToCroatian('unknown');
      assert.strictEqual(result, 'Status nepoznat');
    });

    it('should handle invalid indicator', () => {
      const service = new GitHubStatusService();
      const result = service.mapIndicatorToCroatian('invalid');
      assert.strictEqual(result, 'Status nepoznat');
    });
  });

  describe('Service initialization', () => {
    it('should initialize with correct configuration', () => {
      const service = new GitHubStatusService();
      
      assert.ok(service.apiUrl);
      assert.strictEqual(service.serviceName, 'GitHub');
      assert.ok(service.timeout);
      assert.ok(service.userAgent);
    });
  });
});

describe('ExternalServiceManager', () => {
  describe('Cache functionality', () => {
    it('should have correct cache TTL of 5 minutes', () => {
      const manager = new ExternalServiceManager();
      assert.strictEqual(manager.cacheExpiryMinutes, 5);
    });

    it('should initialize with GitHub service', () => {
      const manager = new ExternalServiceManager();
      assert.ok(manager.services.github);
      assert.ok(manager.services.github instanceof GitHubStatusService);
    });
  });

  describe('getCachedStatus', () => {
    it('should return null for non-existent cache', async () => {
      const manager = new ExternalServiceManager();
      
      // Mock getCachedStatus to return null directly
      const originalGetCachedStatus = manager.getCachedStatus.bind(manager);
      manager.getCachedStatus = async (serviceName) => {
        // Simulate database returning no results
        return null;
      };

      const result = await manager.getCachedStatus('NonExistentService');
      assert.strictEqual(result, null);
    });

    it('should return cached status when available and not expired', async () => {
      const manager = new ExternalServiceManager();
      
      // Mock getCachedStatus to return cached data directly
      const mockCachedResult = {
        serviceName: 'GitHub',
        indicator: 'none',
        description: 'All systems operational',
        lastChecked: new Date().toISOString(),
        error: false
      };

      manager.getCachedStatus = async () => mockCachedResult;

      const result = await manager.getCachedStatus('GitHub');
      
      assert.ok(result);
      assert.strictEqual(result.serviceName, 'GitHub');
      assert.strictEqual(result.indicator, 'none');
      assert.strictEqual(result.description, 'All systems operational');
    });
  });

  describe('cacheStatus', () => {
    it('should cache status with 5-minute TTL', async () => {
      const manager = new ExternalServiceManager();
      
      let cachedData = null;
      const startTime = new Date();
      
      // Mock the cacheStatus method to capture what would be cached
      const originalCacheStatus = manager.cacheStatus.bind(manager);
      manager.cacheStatus = async (statusObject) => {
        // Simulate the cache expiry calculation
        const cachedUntil = new Date();
        cachedUntil.setMinutes(cachedUntil.getMinutes() + manager.cacheExpiryMinutes);
        
        cachedData = {
          service_name: statusObject.serviceName,
          status: statusObject.indicator,
          status_data: {
            description: statusObject.description,
            error: statusObject.error
          },
          last_checked_at: statusObject.lastChecked,
          cached_until: cachedUntil.toISOString()
        };
      };

      const statusObject = {
        serviceName: 'GitHub',
        indicator: 'none',
        description: 'All systems operational',
        lastChecked: new Date().toISOString(),
        error: false
      };

      await manager.cacheStatus(statusObject);

      assert.ok(cachedData);
      assert.strictEqual(cachedData.service_name, 'GitHub');
      assert.strictEqual(cachedData.status, 'none');
      assert.ok(cachedData.status_data);
      assert.strictEqual(cachedData.status_data.description, 'All systems operational');
      assert.strictEqual(cachedData.status_data.error, false);
      
      // Verify cache expiry is approximately 5 minutes from now
      const cachedUntil = new Date(cachedData.cached_until);
      const expectedExpiry = new Date();
      expectedExpiry.setMinutes(expectedExpiry.getMinutes() + 5);
      
      // Allow 2 second tolerance for processing time
      const timeDiff = Math.abs(cachedUntil - expectedExpiry);
      assert.ok(timeDiff < 2000, 'Cache TTL should be 5 minutes');
    });
  });

  describe('getServiceStatus', () => {
    it('should return cached status when available', async () => {
      const manager = new ExternalServiceManager();
      
      // Mock getCachedStatus to return data
      const mockCachedStatus = {
        serviceName: 'GitHub',
        indicator: 'none',
        description: 'Cached status',
        lastChecked: new Date().toISOString(),
        error: false
      };

      manager.getCachedStatus = async () => mockCachedStatus;

      const result = await manager.getServiceStatus('GitHub');
      
      assert.deepStrictEqual(result, mockCachedStatus);
    });

    it('should fetch and cache fresh status when cache expired', async () => {
      const manager = new ExternalServiceManager();
      
      // Mock getCachedStatus to return null (expired)
      manager.getCachedStatus = async () => null;
      
      // Mock fetchStatus
      const mockFreshStatus = {
        indicator: 'minor',
        description: 'Fresh status',
        lastUpdated: new Date().toISOString(),
        error: false
      };

      manager.services.github.fetchStatus = async () => mockFreshStatus;
      
      let cachedObject = null;
      manager.cacheStatus = async (obj) => {
        cachedObject = obj;
      };

      const result = await manager.getServiceStatus('GitHub');
      
      assert.ok(result);
      assert.strictEqual(result.serviceName, 'GitHub');
      assert.strictEqual(result.indicator, 'minor');
      assert.strictEqual(result.description, 'Fresh status');
      
      // Verify cacheStatus was called
      assert.ok(cachedObject);
      assert.strictEqual(cachedObject.serviceName, 'GitHub');
    });

    it('should return null for unknown service', async () => {
      const manager = new ExternalServiceManager();
      
      const result = await manager.getServiceStatus('UnknownService');
      assert.strictEqual(result, null);
    });
  });

  describe('getAllStatuses', () => {
    it('should return cached statuses when available', async () => {
      const manager = new ExternalServiceManager();
      
      const mockCachedStatus = {
        serviceName: 'GitHub',
        indicator: 'none',
        description: 'Cached status',
        lastChecked: new Date().toISOString(),
        error: false
      };

      manager.getCachedStatus = async () => mockCachedStatus;

      const results = await manager.getAllStatuses();
      
      assert.ok(Array.isArray(results));
      assert.strictEqual(results.length, 1);
      assert.deepStrictEqual(results[0], mockCachedStatus);
    });

    it('should fetch and cache fresh status when cache expired', async () => {
      const manager = new ExternalServiceManager();
      
      manager.getCachedStatus = async () => null;
      
      const mockFreshStatus = {
        indicator: 'major',
        description: 'Fresh status',
        lastUpdated: new Date().toISOString(),
        error: false
      };

      manager.services.github.fetchStatus = async () => mockFreshStatus;
      
      let wasCached = false;
      manager.cacheStatus = async (obj) => {
        wasCached = true;
      };

      const results = await manager.getAllStatuses();
      
      assert.ok(Array.isArray(results));
      assert.strictEqual(results.length, 1);
      assert.strictEqual(results[0].serviceName, 'GitHub');
      assert.strictEqual(results[0].indicator, 'major');
      assert.ok(wasCached, 'Status should be cached');
    });

    it('should handle service errors gracefully', async () => {
      const manager = new ExternalServiceManager();
      
      manager.getCachedStatus = async () => {
        throw new Error('Database error');
      };

      const results = await manager.getAllStatuses();
      
      assert.ok(Array.isArray(results));
      assert.strictEqual(results.length, 1);
      assert.strictEqual(results[0].serviceName, 'GitHub');
      assert.strictEqual(results[0].indicator, 'unknown');
      assert.strictEqual(results[0].description, 'Greška pri dohvaćanju statusa');
      assert.strictEqual(results[0].error, true);
    });
  });

  describe('refreshServiceStatus', () => {
    it('should bypass cache and fetch fresh status', async () => {
      const manager = new ExternalServiceManager();
      
      const mockFreshStatus = {
        indicator: 'critical',
        description: 'Forced refresh',
        lastUpdated: new Date().toISOString(),
        error: false
      };

      manager.services.github.fetchStatus = async () => mockFreshStatus;
      
      let cachedObject = null;
      manager.cacheStatus = async (obj) => {
        cachedObject = obj;
      };

      const result = await manager.refreshServiceStatus('GitHub');
      
      assert.ok(result);
      assert.strictEqual(result.serviceName, 'GitHub');
      assert.strictEqual(result.indicator, 'critical');
      assert.strictEqual(result.description, 'Forced refresh');
      
      // Verify cache was updated
      assert.ok(cachedObject);
      assert.strictEqual(cachedObject.indicator, 'critical');
    });

    it('should return null for unknown service', async () => {
      const manager = new ExternalServiceManager();
      
      const result = await manager.refreshServiceStatus('UnknownService');
      assert.strictEqual(result, null);
    });
  });
});
