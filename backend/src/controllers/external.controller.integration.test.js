/**
 * External Service Controller Integration Tests
 * Integration tests for external service API endpoints
 * Requirements: 7.5, 7.7, 7.8, 7.9
 */

import { test, describe } from 'node:test';
import assert from 'node:assert';
import { externalServiceManager } from '../services/external.service.js';

describe('External Service Controller Integration', () => {
  
  test('externalServiceManager.getAllStatuses returns expected structure', async () => {
    // Integration test - actually calls the external service manager
    const statuses = await externalServiceManager.getAllStatuses();
    
    assert.ok(Array.isArray(statuses), 'Should return an array');
    
    if (statuses.length > 0) {
      const status = statuses[0];
      assert.ok(status.serviceName, 'Should have serviceName');
      assert.ok(status.indicator, 'Should have indicator');
      assert.ok(status.description, 'Should have description');
      assert.ok(status.lastChecked, 'Should have lastChecked');
      assert.ok(typeof status.error === 'boolean', 'Should have error boolean');
    }
  });

  test('externalServiceManager.getServiceStatus works for GitHub', async () => {
    // Integration test - fetch GitHub status
    const status = await externalServiceManager.getServiceStatus('GitHub');
    
    if (status) {
      assert.strictEqual(status.serviceName, 'GitHub');
      assert.ok(status.indicator);
      assert.ok(status.description);
      assert.ok(status.lastChecked);
    }
  });

  test('externalServiceManager handles non-existent service gracefully', async () => {
    const status = await externalServiceManager.getServiceStatus('NonExistentService');
    assert.strictEqual(status, null, 'Should return null for non-existent service');
  });

  test('Requirement 7.9 - Service continues operating when external API fails', async () => {
    // Even if external APIs fail, getAllStatuses should return something
    const statuses = await externalServiceManager.getAllStatuses();
    
    // Should always return an array, even if empty or with error statuses
    assert.ok(Array.isArray(statuses));
    
    // Check if any status has error flag
    statuses.forEach(status => {
      assert.ok(typeof status.error === 'boolean');
      if (status.error) {
        // If there's an error, should still have fallback values
        assert.ok(status.indicator === 'unknown');
        assert.ok(status.description);
      }
    });
  });

  test('Requirement 7.7 - All returned statuses have required fields', async () => {
    const statuses = await externalServiceManager.getAllStatuses();
    
    const requiredFields = ['serviceName', 'indicator', 'description', 'lastChecked', 'error'];
    
    statuses.forEach(status => {
      requiredFields.forEach(field => {
        assert.ok(status.hasOwnProperty(field), `Status should have ${field} field`);
      });
    });
  });
});
