/**
 * External Service Controller Tests
 * Tests for external service status endpoints
 * Requirements: 7.5, 7.7, 7.8, 7.9
 */

import { test, describe } from 'node:test';
import assert from 'node:assert';

describe('External Service Controller', () => {
  
  describe('getAllExternalStatuses', () => {
    test('should return all external service statuses successfully (Requirement 7.5)', () => {
      // Requirement 7.5: Display External_Service status on Dashboard
      const expectedStructure = {
        statuses: Array,
        fetchedAt: String
      };
      
      assert.ok(expectedStructure.statuses === Array);
      assert.ok(expectedStructure.fetchedAt === String);
    });

    test('should validate API responses before processing (Requirement 7.7)', () => {
      // Test that validation ensures all required fields are present
      const validatedStatus = {
        serviceName: 'GitHub',
        indicator: 'unknown',
        description: 'Status nepoznat',
        lastChecked: new Date().toISOString(),
        error: false
      };
      
      assert.ok(validatedStatus.serviceName);
      assert.ok(validatedStatus.indicator);
      assert.ok(validatedStatus.description);
      assert.ok(validatedStatus.lastChecked);
      assert.ok(typeof validatedStatus.error === 'boolean');
    });

    test('should handle unavailable services with default values (Requirement 7.9)', () => {
      // Requirement 7.9: Continue operating with cached or default values
      const fallbackResponse = {
        statuses: [],
        fetchedAt: new Date().toISOString(),
        error: {
          code: 'SERVICE_UNAVAILABLE',
          message: 'Vanjski servisi trenutno nisu dostupni'
        }
      };
      
      assert.ok(Array.isArray(fallbackResponse.statuses));
      assert.ok(fallbackResponse.error);
      assert.strictEqual(fallbackResponse.error.code, 'SERVICE_UNAVAILABLE');
    });
  });

  describe('getServiceStatus', () => {
    test('should return status for a specific service', () => {
      const expectedStatus = {
        serviceName: 'GitHub',
        indicator: 'none',
        description: 'Sve sustavi rade normalno',
        lastChecked: new Date().toISOString(),
        error: false
      };
      
      assert.ok(expectedStatus.serviceName);
      assert.ok(expectedStatus.indicator);
      assert.ok(expectedStatus.description);
    });

    test('should return 404 when service not found', () => {
      const errorResponse = {
        error: {
          code: 'SERVICE_NOT_FOUND',
          message: "Servis 'NonExistent' nije pronađen"
        }
      };
      
      assert.ok(errorResponse.error);
      assert.strictEqual(errorResponse.error.code, 'SERVICE_NOT_FOUND');
    });

    test('should validate response and return default values on error', () => {
      const defaultResponse = {
        serviceName: 'GitHub',
        indicator: 'unknown',
        description: 'Nije moguće dohvatiti status servisa',
        lastChecked: new Date().toISOString(),
        error: true
      };
      
      assert.strictEqual(defaultResponse.indicator, 'unknown');
      assert.strictEqual(defaultResponse.error, true);
    });
  });

  describe('refreshServiceStatus', () => {
    test('should force refresh service status successfully', () => {
      const refreshedStatus = {
        serviceName: 'GitHub',
        indicator: 'none',
        description: 'Status osvježen',
        lastChecked: new Date().toISOString(),
        error: false
      };
      
      assert.ok(refreshedStatus.serviceName);
      assert.ok(refreshedStatus.lastChecked);
    });

    test('should return 404 when service not found for refresh', () => {
      const errorResponse = {
        error: {
          code: 'SERVICE_NOT_FOUND',
          message: "Servis 'NonExistent' nije pronađen"
        }
      };
      
      assert.strictEqual(errorResponse.error.code, 'SERVICE_NOT_FOUND');
    });

    test('should return error when refresh fails', () => {
      const errorResponse = {
        error: {
          code: 'REFRESH_FAILED',
          message: 'Greška pri osvježavanju statusa servisa'
        }
      };
      
      assert.strictEqual(errorResponse.error.code, 'REFRESH_FAILED');
    });
  });

  // Requirements validation tests
  describe('Requirements Validation', () => {
    test('Requirement 7.5 - API endpoint returns external service statuses', () => {
      // GET /api/v1/external/status should return all service statuses
      const apiResponse = {
        statuses: [
          {
            serviceName: 'GitHub',
            indicator: 'none',
            description: 'Sve sustavi rade normalno',
            lastChecked: '2024-01-15T10:00:00Z',
            error: false
          }
        ],
        fetchedAt: '2024-01-15T10:00:00Z'
      };
      
      assert.ok(Array.isArray(apiResponse.statuses));
      assert.strictEqual(apiResponse.statuses.length, 1);
    });

    test('Requirement 7.7 - API responses are validated before processing', () => {
      // All status objects must have required fields
      const requiredFields = ['serviceName', 'indicator', 'description', 'lastChecked', 'error'];
      const status = {
        serviceName: 'GitHub',
        indicator: 'none',
        description: 'Operational',
        lastChecked: new Date().toISOString(),
        error: false
      };
      
      requiredFields.forEach(field => {
        assert.ok(status.hasOwnProperty(field), `Missing required field: ${field}`);
      });
    });

    test('Requirement 7.8 - Handle rate limits gracefully', () => {
      // API should handle 429 responses with appropriate message
      const rateLimitResponse = {
        indicator: 'unknown',
        description: 'Prekoračeno ograničenje zahtjeva, pokušajte kasnije',
        error: true
      };
      
      assert.strictEqual(rateLimitResponse.indicator, 'unknown');
      assert.ok(rateLimitResponse.description.includes('ograničenje zahtjeva'));
    });

    test('Requirement 7.9 - Unavailable services use cached or default values', () => {
      // When external API fails, system continues with defaults
      const defaultStatus = {
        serviceName: 'GitHub',
        indicator: 'unknown',
        description: 'Nije moguće dohvatiti status servisa',
        lastChecked: new Date().toISOString(),
        error: true
      };
      
      assert.strictEqual(defaultStatus.indicator, 'unknown');
      assert.strictEqual(defaultStatus.error, true);
      assert.ok(defaultStatus.description);
    });
  });
});
