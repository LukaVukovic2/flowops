/**
 * External Service Controller
 * Handles external service status API endpoints
 * Requirements: 7.5, 7.7, 7.8, 7.9
 */

import { externalServiceManager } from '../services/external.service.js';
import logger from '../utils/logger.js';

/**
 * Get all external service statuses
 * 
 * @route   GET /api/v1/external/status
 * @access  Public (visible on dashboard)
 * 
 * Requirement 7.5: Display External_Service status on Dashboard
 * Requirement 7.7: Validate API responses before processing
 * Requirement 7.8: Handle External_Service API rate limits gracefully
 * Requirement 7.9: Continue operating with cached or default values when API unavailable
 * 
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export async function getAllExternalStatuses(req, res) {
  try {
    logger.info('Fetching all external service statuses');

    // Requirement 7.9: Continue operating with cached or default values
    // The service manager handles caching and fallback automatically
    const statuses = await externalServiceManager.getAllStatuses();

    // Requirement 7.7: Validate API responses before processing
    // Validate that we have a valid response array
    if (!Array.isArray(statuses)) {
      logger.error('Invalid response from external service manager');
      return res.status(500).json({
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Greška pri dohvaćanju statusa vanjskih servisa'
        }
      });
    }

    // Validate each status object
    const validatedStatuses = statuses.map(status => {
      // Ensure all required fields are present
      return {
        serviceName: status.serviceName || 'Nepoznat servis',
        indicator: status.indicator || 'unknown',
        description: status.description || 'Status nepoznat',
        lastChecked: status.lastChecked || new Date().toISOString(),
        error: status.error || false
      };
    });

    // Log the fetch for monitoring (Requirement 7.10)
    logger.info('External service statuses fetched successfully', {
      count: validatedStatuses.length,
      services: validatedStatuses.map(s => s.serviceName)
    });

    // Return the statuses
    res.json({
      statuses: validatedStatuses,
      fetchedAt: new Date().toISOString()
    });

  } catch (error) {
    // Requirement 7.9: Handle unavailable services gracefully
    logger.error('Error fetching external service statuses:', error);

    // Return empty array with error flag instead of failing completely
    // This ensures the dashboard continues to function
    res.status(200).json({
      statuses: [],
      fetchedAt: new Date().toISOString(),
      error: {
        code: 'SERVICE_UNAVAILABLE',
        message: 'Vanjski servisi trenutno nisu dostupni'
      }
    });
  }
}

/**
 * Get status for a specific external service
 * 
 * @route   GET /api/v1/external/status/:serviceName
 * @access  Public
 * 
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export async function getServiceStatus(req, res) {
  try {
    const { serviceName } = req.params;

    logger.info(`Fetching status for service: ${serviceName}`);

    // Fetch the service status
    const status = await externalServiceManager.getServiceStatus(serviceName);

    if (!status) {
      return res.status(404).json({
        error: {
          code: 'SERVICE_NOT_FOUND',
          message: `Servis '${serviceName}' nije pronađen`
        }
      });
    }

    // Requirement 7.7: Validate response before processing
    const validatedStatus = {
      serviceName: status.serviceName || serviceName,
      indicator: status.indicator || 'unknown',
      description: status.description || 'Status nepoznat',
      lastChecked: status.lastChecked || new Date().toISOString(),
      error: status.error || false
    };

    logger.info(`Service status fetched: ${serviceName}`, {
      indicator: validatedStatus.indicator
    });

    res.json(validatedStatus);

  } catch (error) {
    logger.error(`Error fetching service status for ${req.params.serviceName}:`, error);

    // Requirement 7.9: Return default values on error
    res.status(200).json({
      serviceName: req.params.serviceName,
      indicator: 'unknown',
      description: 'Nije moguće dohvatiti status servisa',
      lastChecked: new Date().toISOString(),
      error: true
    });
  }
}

/**
 * Force refresh status for a specific service (bypass cache)
 * 
 * @route   POST /api/v1/external/status/:serviceName/refresh
 * @access  Authenticated (Tehničar, Administrator)
 * 
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export async function refreshServiceStatus(req, res) {
  try {
    const { serviceName } = req.params;

    logger.info(`Force refreshing status for service: ${serviceName}`, {
      userId: req.user?.id
    });

    // Force refresh the service status
    const status = await externalServiceManager.refreshServiceStatus(serviceName);

    if (!status) {
      return res.status(404).json({
        error: {
          code: 'SERVICE_NOT_FOUND',
          message: `Servis '${serviceName}' nije pronađen`
        }
      });
    }

    // Validate response
    const validatedStatus = {
      serviceName: status.serviceName || serviceName,
      indicator: status.indicator || 'unknown',
      description: status.description || 'Status nepoznat',
      lastChecked: status.lastChecked || new Date().toISOString(),
      error: status.error || false
    };

    logger.info(`Service status refreshed: ${serviceName}`, {
      indicator: validatedStatus.indicator,
      userId: req.user?.id
    });

    res.json(validatedStatus);

  } catch (error) {
    logger.error(`Error refreshing service status for ${req.params.serviceName}:`, error);

    res.status(500).json({
      error: {
        code: 'REFRESH_FAILED',
        message: 'Greška pri osvježavanju statusa servisa'
      }
    });
  }
}
