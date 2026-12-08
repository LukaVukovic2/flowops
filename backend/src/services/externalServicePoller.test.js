/**
 * External Service Poller Tests
 * Tests for scheduled polling and workflow integration
 */

import { describe, it, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { ExternalServicePoller } from './externalServicePoller.js';
import { externalServiceManager } from './external.service.js';
import workflowEngine from '../workflow-engine/engine.js';
import supabase from '../config/database.js';

// Mock dependencies
let mockServiceManager;
let mockWorkflowEngine;
let mockSupabase;

describe('ExternalServicePoller', () => {
  let poller;

  beforeEach(() => {
    poller = new ExternalServicePoller();
    poller.isPolling = false; // Ensure not polling
    poller.previousStatuses.clear();
  });

  afterEach(() => {
    if (poller.isPolling) {
      poller.stop();
    }
  });

  describe('start()', () => {
    it('should start polling scheduler', () => {
      poller.start();
      
      assert.strictEqual(poller.isPolling, true);
      assert.notStrictEqual(poller.pollingTask, null);
    });

    it('should not start if already polling', () => {
      poller.start();
      const firstTask = poller.pollingTask;
      
      poller.start(); // Try to start again
      
      assert.strictEqual(poller.pollingTask, firstTask); // Same task
      assert.strictEqual(poller.isPolling, true);
    });
  });

  describe('stop()', () => {
    it('should stop polling scheduler', () => {
      poller.start();
      assert.strictEqual(poller.isPolling, true);
      
      poller.stop();
      
      assert.strictEqual(poller.isPolling, false);
    });

    it('should handle stop when not polling', () => {
      // Should not throw
      poller.stop();
      assert.strictEqual(poller.isPolling, false);
    });
  });

  describe('poll()', () => {
    it('should poll all services and update cache', async () => {
      // This is an integration test that requires database
      // For unit testing, we'd need to mock externalServiceManager
      
      // Just verify it doesn't throw
      await assert.doesNotReject(async () => {
        await poller.poll();
      });
    });

    it('should handle errors during polling gracefully', async () => {
      // Mock to force error
      const originalRefresh = externalServiceManager.refreshServiceStatus;
      externalServiceManager.refreshServiceStatus = async () => {
        throw new Error('Network error');
      };

      // Should not throw - should handle error gracefully
      await assert.doesNotReject(async () => {
        await poller.poll();
      });

      // Restore original
      externalServiceManager.refreshServiceStatus = originalRefresh;
    });
  });

  describe('_checkStatusChange()', () => {
    it('should detect status change and trigger workflow event', async () => {
      const serviceName = 'GitHub';
      
      // Set previous status
      poller.previousStatuses.set(serviceName, {
        indicator: 'none',
        description: 'All systems operational',
        lastChecked: new Date().toISOString()
      });

      // Current status (changed)
      const currentStatus = {
        indicator: 'minor',
        description: 'Minor service issues',
        lastChecked: new Date().toISOString()
      };

      // Mock workflow engine to track if event was triggered
      let eventTriggered = false;
      let eventData = null;
      const originalProcessEvent = workflowEngine.processEvent;
      workflowEngine.processEvent = async (eventType, data) => {
        eventTriggered = true;
        eventData = data;
        return [];
      };

      // Check status change
      await poller._checkStatusChange(serviceName, currentStatus);

      // Verify event was triggered
      assert.strictEqual(eventTriggered, true);
      assert.strictEqual(eventData.serviceName, serviceName);
      assert.strictEqual(eventData.previousStatus, 'none');
      assert.strictEqual(eventData.currentStatus, 'minor');

      // Verify previous status was updated
      const updatedPrevious = poller.previousStatuses.get(serviceName);
      assert.strictEqual(updatedPrevious.indicator, 'minor');

      // Restore original
      workflowEngine.processEvent = originalProcessEvent;
    });

    it('should not trigger event if status unchanged', async () => {
      const serviceName = 'GitHub';
      
      // Set previous status
      poller.previousStatuses.set(serviceName, {
        indicator: 'none',
        description: 'All systems operational',
        lastChecked: new Date().toISOString()
      });

      // Current status (same as previous)
      const currentStatus = {
        indicator: 'none',
        description: 'All systems operational',
        lastChecked: new Date().toISOString()
      };

      // Mock workflow engine
      let eventTriggered = false;
      const originalProcessEvent = workflowEngine.processEvent;
      workflowEngine.processEvent = async () => {
        eventTriggered = true;
        return [];
      };

      // Check status change
      await poller._checkStatusChange(serviceName, currentStatus);

      // Verify event was NOT triggered
      assert.strictEqual(eventTriggered, false);

      // Restore original
      workflowEngine.processEvent = originalProcessEvent;
    });

    it('should not trigger event on first poll (no previous status)', async () => {
      const serviceName = 'GitHub';
      
      // No previous status set
      assert.strictEqual(poller.previousStatuses.has(serviceName), false);

      const currentStatus = {
        indicator: 'none',
        description: 'All systems operational',
        lastChecked: new Date().toISOString()
      };

      // Mock workflow engine
      let eventTriggered = false;
      const originalProcessEvent = workflowEngine.processEvent;
      workflowEngine.processEvent = async () => {
        eventTriggered = true;
        return [];
      };

      // Check status change
      await poller._checkStatusChange(serviceName, currentStatus);

      // Verify event was NOT triggered (first poll)
      assert.strictEqual(eventTriggered, false);

      // Verify previous status was set for next poll
      assert.strictEqual(poller.previousStatuses.has(serviceName), true);
      assert.strictEqual(poller.previousStatuses.get(serviceName).indicator, 'none');

      // Restore original
      workflowEngine.processEvent = originalProcessEvent;
    });

    it('should handle workflow engine errors gracefully', async () => {
      const serviceName = 'GitHub';
      
      // Set previous status
      poller.previousStatuses.set(serviceName, {
        indicator: 'none',
        description: 'All systems operational',
        lastChecked: new Date().toISOString()
      });

      // Current status (changed)
      const currentStatus = {
        indicator: 'minor',
        description: 'Minor service issues',
        lastChecked: new Date().toISOString()
      };

      // Mock workflow engine to throw error
      const originalProcessEvent = workflowEngine.processEvent;
      workflowEngine.processEvent = async () => {
        throw new Error('Workflow engine error');
      };

      // Should not throw - should handle error gracefully
      await assert.doesNotReject(async () => {
        await poller._checkStatusChange(serviceName, currentStatus);
      });

      // Restore original
      workflowEngine.processEvent = originalProcessEvent;
    });
  });

  describe('_logApiInteraction()', () => {
    it('should log successful API interaction', async () => {
      const serviceName = 'GitHub';
      const statusData = {
        indicator: 'none',
        description: 'All systems operational',
        error: false
      };

      // Should not throw
      await assert.doesNotReject(async () => {
        await poller._logApiInteraction(serviceName, 'success', 150, statusData);
      });
    });

    it('should log failed API interaction', async () => {
      const serviceName = 'GitHub';
      const errorMessage = 'Network timeout';

      // Should not throw
      await assert.doesNotReject(async () => {
        await poller._logApiInteraction(serviceName, 'error', 5000, null, errorMessage);
      });
    });

    it('should handle logging errors gracefully', async () => {
      // Mock supabase to throw error
      const originalFrom = supabase.from;
      supabase.from = () => ({
        insert: async () => {
          throw new Error('Database error');
        }
      });

      // Should not throw - should handle logging error gracefully
      await assert.doesNotReject(async () => {
        await poller._logApiInteraction('GitHub', 'success', 100, {});
      });

      // Restore original
      supabase.from = originalFrom;
    });
  });

  describe('getStatus()', () => {
    it('should return current polling status', () => {
      const status = poller.getStatus();
      
      assert.strictEqual(typeof status, 'object');
      assert.strictEqual(typeof status.isPolling, 'boolean');
      assert.ok(Array.isArray(status.trackedServices));
      assert.strictEqual(typeof status.lastStatuses, 'object');
    });

    it('should include tracked services', () => {
      poller.previousStatuses.set('GitHub', {
        indicator: 'none',
        description: 'Operational',
        lastChecked: new Date().toISOString()
      });

      const status = poller.getStatus();
      
      assert.strictEqual(status.trackedServices.length, 1);
      assert.strictEqual(status.trackedServices[0], 'GitHub');
      assert.strictEqual(status.lastStatuses.GitHub.indicator, 'none');
    });
  });

  describe('forcePoll()', () => {
    it('should trigger immediate poll', async () => {
      // Should not throw
      await assert.doesNotReject(async () => {
        await poller.forcePoll();
      });
    });
  });
});
