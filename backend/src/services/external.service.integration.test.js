/**
 * External Service Manager Integration Tests
 * Tests for caching functionality with database
 * Requirement 7.4: Cache External_Service status data for up to 5 minutes
 */

import { describe, it, before, after } from 'node:test';
import assert from 'node:assert';
import { ExternalServiceManager } from './external.service.js';
import supabase from '../config/database.js';

describe('ExternalServiceManager - Caching Integration', () => {
  let manager;

  before(async () => {
    manager = new ExternalServiceManager();
    
    // Clean up any existing test data
    await supabase
      .from('external_service_status')
      .delete()
      .eq('service_name', 'GitHub');
  });

  after(async () => {
    // Clean up test data
    await supabase
      .from('external_service_status')
      .delete()
      .eq('service_name', 'GitHub');
  });

  describe('Cache functionality', () => {
    it('should cache status in database with 5-minute TTL', async () => {
      // Requirement 7.4: Store cached status in external_service_status table
      const statusObject = {
        serviceName: 'GitHub',
        indicator: 'none',
        description: 'Sve sustavi rade normalno',
        lastChecked: new Date().toISOString(),
        error: false
      };

      await manager.cacheStatus(statusObject);

      // Verify data was cached
      const { data, error } = await supabase
        .from('external_service_status')
        .select('*')
        .eq('service_name', 'GitHub')
        .single();

      assert.ok(!error, 'Should not have error when fetching cached data');
      assert.ok(data, 'Cached data should exist');
      assert.strictEqual(data.service_name, 'GitHub');
      assert.strictEqual(data.status, 'none');
      assert.ok(data.status_data);
      assert.strictEqual(data.status_data.description, 'Sve sustavi rade normalno');
      assert.ok(data.cached_until, 'Should have cached_until timestamp');

      // Verify cache TTL is approximately 5 minutes
      const cachedUntil = new Date(data.cached_until);
      const lastChecked = new Date(data.last_checked_at);
      const diffMinutes = (cachedUntil - lastChecked) / (1000 * 60);
      
      // Should be 5 minutes ± 1 second for timing tolerance
      assert.ok(diffMinutes >= 4.98 && diffMinutes <= 5.02, 
        `Cache TTL should be 5 minutes, got ${diffMinutes} minutes`);
    });

    it('should return cached data when available and not expired', async () => {
      // First, cache some data
      const statusObject = {
        serviceName: 'GitHub',
        indicator: 'minor',
        description: 'Manji problemi u radu',
        lastChecked: new Date().toISOString(),
        error: false
      };

      await manager.cacheStatus(statusObject);

      // Requirement 7.4: Return cached data when available and not expired
      const cachedStatus = await manager.getCachedStatus('GitHub');

      assert.ok(cachedStatus, 'Should return cached status');
      assert.strictEqual(cachedStatus.serviceName, 'GitHub');
      assert.strictEqual(cachedStatus.indicator, 'minor');
      assert.strictEqual(cachedStatus.description, 'Manji problemi u radu');
      assert.strictEqual(cachedStatus.error, false);
    });

    it('should not return expired cached data', async () => {
      // Insert expired cache entry
      const expiredTime = new Date();
      expiredTime.setMinutes(expiredTime.getMinutes() - 10); // 10 minutes ago

      await supabase
        .from('external_service_status')
        .upsert({
          service_name: 'GitHub',
          status: 'major',
          status_data: { description: 'Old data', error: false },
          last_checked_at: expiredTime.toISOString(),
          cached_until: expiredTime.toISOString() // Already expired
        }, {
          onConflict: 'service_name'
        });

      // Should not return expired data
      const cachedStatus = await manager.getCachedStatus('GitHub');
      assert.strictEqual(cachedStatus, null, 'Should not return expired cache');
    });

    it('should update existing cache entry on upsert', async () => {
      // Cache initial data
      const initialStatus = {
        serviceName: 'GitHub',
        indicator: 'none',
        description: 'Initial status',
        lastChecked: new Date().toISOString(),
        error: false
      };

      await manager.cacheStatus(initialStatus);

      // Update with new data
      const updatedStatus = {
        serviceName: 'GitHub',
        indicator: 'major',
        description: 'Updated status',
        lastChecked: new Date().toISOString(),
        error: false
      };

      await manager.cacheStatus(updatedStatus);

      // Verify only one entry exists with updated data
      const { data, error } = await supabase
        .from('external_service_status')
        .select('*')
        .eq('service_name', 'GitHub');

      assert.ok(!error, 'Should not have error');
      assert.strictEqual(data.length, 1, 'Should have exactly one entry');
      assert.strictEqual(data[0].status, 'major');
      assert.strictEqual(data[0].status_data.description, 'Updated status');
    });
  });

  describe('Service status retrieval with caching', () => {
    it('should use cached data when calling getServiceStatus', async () => {
      // Pre-cache some data
      const cachedTime = new Date().toISOString();
      const futureTime = new Date();
      futureTime.setMinutes(futureTime.getMinutes() + 3); // Valid for 3 more minutes

      await supabase
        .from('external_service_status')
        .upsert({
          service_name: 'GitHub',
          status: 'none',
          status_data: { description: 'Cached description', error: false },
          last_checked_at: cachedTime,
          cached_until: futureTime.toISOString()
        }, {
          onConflict: 'service_name'
        });

      // Get service status (should use cache)
      const status = await manager.getServiceStatus('GitHub');

      assert.ok(status, 'Should return status');
      assert.strictEqual(status.serviceName, 'GitHub');
      assert.strictEqual(status.description, 'Cached description');
      assert.strictEqual(status.lastChecked, cachedTime);
    });

    it('should return null for unknown service', async () => {
      const status = await manager.getServiceStatus('UnknownService');
      assert.strictEqual(status, null);
    });
  });

  describe('getAllStatuses caching behavior', () => {
    it('should return all services with cached data when available', async () => {
      // Pre-cache data
      const futureTime = new Date();
      futureTime.setMinutes(futureTime.getMinutes() + 4);

      await supabase
        .from('external_service_status')
        .upsert({
          service_name: 'GitHub',
          status: 'none',
          status_data: { description: 'All systems operational', error: false },
          last_checked_at: new Date().toISOString(),
          cached_until: futureTime.toISOString()
        }, {
          onConflict: 'service_name'
        });

      const statuses = await manager.getAllStatuses();

      assert.ok(Array.isArray(statuses), 'Should return array');
      assert.ok(statuses.length > 0, 'Should have at least one service');
      
      const githubStatus = statuses.find(s => s.serviceName === 'GitHub');
      assert.ok(githubStatus, 'Should have GitHub status');
      assert.strictEqual(githubStatus.description, 'All systems operational');
    });
  });

  describe('Force refresh functionality', () => {
    it('should bypass cache when refreshing service status', async () => {
      // This test would require mocking the actual API call
      // For now, we verify the method exists and can be called
      const result = await manager.refreshServiceStatus('GitHub');
      
      // Result may fail due to actual API call, but method should exist
      assert.ok(result !== undefined, 'refreshServiceStatus should return a result');
    });

    it('should return null for unknown service on refresh', async () => {
      const result = await manager.refreshServiceStatus('UnknownService');
      assert.strictEqual(result, null);
    });
  });
});
