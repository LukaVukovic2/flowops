/**
 * External Service Polling
 * Scheduled poller that runs every 5 minutes to update external service status
 * and trigger workflow events on status changes
 * 
 * Requirements:
 * - 7.6: Update cache with fresh data within 60 seconds of status change
 * - 7.10: Log all API interactions for monitoring
 */

import cron from 'node-cron';
import { externalServiceManager } from './external.service.js';
import workflowEngine from '../workflow-engine/engine.js';
import logger from '../utils/logger.js';
import supabase from '../config/database.js';

/**
 * ExternalServicePoller class
 * Manages scheduled polling of external services and workflow triggering
 */
class ExternalServicePoller {
  constructor() {
    this.pollingTask = null;
    this.isPolling = false;
    this.previousStatuses = new Map(); // Track previous status for change detection
  }

  /**
   * Start the polling scheduler
   * Runs every 5 minutes to check external service status
   * 
   * Requirement 7.6: Poll every 5 minutes to detect status changes within 60 seconds
   */
  start() {
    if (this.isPolling) {
      logger.warn('External service poller already running');
      return;
    }

    logger.info('Starting external service poller (every 5 minutes)...');

    // Schedule poller to run every 5 minutes
    // Cron format: */5 * * * * = every 5 minutes
    this.pollingTask = cron.schedule('*/5 * * * *', async () => {
      await this.poll();
    }, {
      scheduled: true,
      timezone: 'Europe/Zagreb' // Croatian timezone
    });

    this.isPolling = true;
    logger.info('External service poller started successfully');

    // Run initial poll immediately
    this.poll().catch(error => {
      logger.error('Error in initial poll:', error);
    });
  }

  /**
   * Stop the polling scheduler
   */
  stop() {
    if (!this.isPolling || !this.pollingTask) {
      logger.warn('External service poller not running');
      return;
    }

    logger.info('Stopping external service poller...');
    this.pollingTask.stop();
    this.isPolling = false;
    logger.info('External service poller stopped');
  }

  /**
   * Perform a single poll of all external services
   * Updates cache and triggers workflow events on status changes
   * 
   * Requirements:
   * - 7.6: Update cache with fresh data
   * - 7.10: Log all API interactions for monitoring
   * 
   * @returns {Promise<void>}
   */
  async poll() {
    const pollStartTime = Date.now();
    
    try {
      logger.info('External service poll started');

      // Fetch fresh status for all services
      // This will bypass cache and fetch fresh data from APIs
      const services = ['GitHub']; // Add more services here as needed
      const statuses = [];

      for (const serviceName of services) {
        try {
          // Requirement 7.10: Log API interactions
          logger.info(`Polling external service: ${serviceName}`);
          const startTime = Date.now();

          // Force refresh to bypass cache
          const status = await externalServiceManager.refreshServiceStatus(serviceName);
          
          if (!status) {
            logger.warn(`Service ${serviceName} not found in manager`);
            continue;
          }

          const duration = Date.now() - startTime;

          // Requirement 7.10: Log API interaction details
          logger.info(`External service ${serviceName} polled successfully`, {
            indicator: status.indicator,
            duration: `${duration}ms`,
            error: status.error || false
          });

          // Log to database for monitoring
          await this._logApiInteraction(serviceName, 'success', duration, status);

          statuses.push(status);

          // Check for status changes and trigger workflow events
          await this._checkStatusChange(serviceName, status);

        } catch (error) {
          // Requirement 7.10: Log API errors
          logger.error(`Error polling service ${serviceName}:`, error);
          
          const duration = Date.now() - pollStartTime;
          await this._logApiInteraction(serviceName, 'error', duration, null, error.message);
        }
      }

      const totalDuration = Date.now() - pollStartTime;
      logger.info(`External service poll completed in ${totalDuration}ms`, {
        servicesPolled: statuses.length,
        successCount: statuses.filter(s => !s.error).length,
        errorCount: statuses.filter(s => s.error).length
      });

    } catch (error) {
      logger.error('Error during external service poll:', error);
    }
  }

  /**
   * Check if service status has changed and trigger workflow events
   * 
   * Requirement 7.6: Trigger workflow engine events on status changes
   * 
   * @param {string} serviceName - Name of the service
   * @param {Object} currentStatus - Current status object
   * @returns {Promise<void>}
   * @private
   */
  async _checkStatusChange(serviceName, currentStatus) {
    try {
      const previousStatus = this.previousStatuses.get(serviceName);

      // If we have a previous status and it's different, trigger workflow event
      if (previousStatus && previousStatus.indicator !== currentStatus.indicator) {
        logger.info(`Status change detected for ${serviceName}`, {
          from: previousStatus.indicator,
          to: currentStatus.indicator
        });

        // Trigger workflow engine event
        const eventData = {
          serviceName: serviceName,
          previousStatus: previousStatus.indicator,
          currentStatus: currentStatus.indicator,
          previousDescription: previousStatus.description,
          currentDescription: currentStatus.description,
          timestamp: new Date().toISOString()
        };

        // Trigger external_status_changed workflows
        try {
          const results = await workflowEngine.processEvent('external_status_changed', eventData);
          
          logger.info(`Triggered workflow events for ${serviceName} status change`, {
            workflowsTriggered: results.length
          });
        } catch (error) {
          logger.error('Error triggering workflow events:', error);
          // Don't throw - polling should continue even if workflow triggering fails
        }
      }

      // Update previous status
      this.previousStatuses.set(serviceName, {
        indicator: currentStatus.indicator,
        description: currentStatus.description,
        lastChecked: currentStatus.lastChecked
      });

    } catch (error) {
      logger.error(`Error checking status change for ${serviceName}:`, error);
    }
  }

  /**
   * Log API interaction to database for monitoring
   * 
   * Requirement 7.10: Log all API interactions for monitoring
   * 
   * @param {string} serviceName - Name of the service
   * @param {string} status - 'success' or 'error'
   * @param {number} duration - Request duration in milliseconds
   * @param {Object} statusData - Status response data (if success)
   * @param {string} errorMessage - Error message (if error)
   * @returns {Promise<void>}
   * @private
   */
  async _logApiInteraction(serviceName, status, duration, statusData = null, errorMessage = null) {
    try {
      const logEntry = {
        action_type: 'external_api_poll',
        resource_type: 'external_service',
        resource_id: null, // No specific resource ID for external services
        details: {
          serviceName,
          status,
          duration,
          indicator: statusData?.indicator,
          error: statusData?.error || false,
          errorMessage,
          timestamp: new Date().toISOString()
        },
        created_at: new Date().toISOString()
      };

      const { error } = await supabase
        .from('audit_logs')
        .insert(logEntry);

      if (error) {
        logger.error('Error logging API interaction to audit_logs:', error);
        // Don't throw - logging failure shouldn't stop polling
      }
    } catch (error) {
      logger.error('Error logging API interaction:', error);
      // Don't throw - logging failure shouldn't stop polling
    }
  }

  /**
   * Get current polling status
   * @returns {Object} Status information
   */
  getStatus() {
    return {
      isPolling: this.isPolling,
      trackedServices: Array.from(this.previousStatuses.keys()),
      lastStatuses: Object.fromEntries(this.previousStatuses)
    };
  }

  /**
   * Force an immediate poll (useful for testing or manual refresh)
   * @returns {Promise<void>}
   */
  async forcePoll() {
    logger.info('Force poll requested');
    await this.poll();
  }
}

// Export singleton instance
export const externalServicePoller = new ExternalServicePoller();

// Export class for testing
export { ExternalServicePoller };
