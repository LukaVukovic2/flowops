/**
 * External Service Integration
 * Handles GitHub Status API and other external service status checks
 * Requirements: 7.1, 7.2, 7.3
 */

import axios from 'axios';
import externalConfig from '../config/external.js';
import supabase from '../config/database.js';

/**
 * GitHubStatusService class for fetching GitHub service status
 * Requirement 7.1: Integrate with at least one External_Service status API
 * Requirement 7.2: Make HTTP request and parse JSON response
 * Requirement 7.3: Handle API errors gracefully with fallback messages in Croatian
 */
class GitHubStatusService {
  constructor() {
    this.apiUrl = externalConfig.githubStatusApi;
    this.timeout = externalConfig.requestTimeoutMs;
    this.userAgent = externalConfig.userAgent;
    this.serviceName = 'GitHub';
  }

  /**
   * Fetch current status from GitHub Status API
   * @returns {Promise<Object>} Status object with indicator and description
   */
  async fetchStatus() {
    try {
      // Requirement 7.2: Make HTTP request to External_Service API
      const response = await axios.get(this.apiUrl, {
        timeout: this.timeout,
        headers: {
          'User-Agent': this.userAgent,
          'Accept': 'application/json'
        }
      });

      // Requirement 7.2: Parse JSON response extracting status indicator and description
      const { status } = response.data;
      
      if (!status) {
        throw new Error('Invalid API response: missing status field');
      }

      return {
        indicator: status.indicator || 'unknown',
        description: status.description || 'Status nepoznat',
        lastUpdated: new Date().toISOString()
      };

    } catch (error) {
      // Requirement 7.3: Handle API errors gracefully with fallback messages in Croatian
      console.error('GitHub Status API error:', error.message);
      
      return this.getFallbackStatus(error);
    }
  }

  /**
   * Get fallback status when API fails
   * Requirement 7.3: Display fallback message in Croatian
   * 
   * @param {Error} error - The error that occurred
   * @returns {Object} Fallback status object
   */
  getFallbackStatus(error) {
    let description = 'Nije moguće dohvatiti status servisa';
    
    if (error.code === 'ECONNABORTED') {
      description = 'Vrijeme čekanja isteklo pri dohvaćanju statusa';
    } else if (error.code === 'ENOTFOUND' || error.code === 'EAI_AGAIN') {
      description = 'Servis za provjeru statusa nije dostupan';
    } else if (error.response) {
      // API returned error response
      if (error.response.status === 429) {
        description = 'Prekoračeno ograničenje zahtjeva, pokušajte kasnije';
      } else if (error.response.status >= 500) {
        description = 'Greška na servisu za provjeru statusa';
      }
    }

    return {
      indicator: 'unknown',
      description,
      lastUpdated: new Date().toISOString(),
      error: true
    };
  }

  /**
   * Map GitHub status indicator to Croatian status text
   * @param {string} indicator - Status indicator (none, minor, major, critical)
   * @returns {string} Croatian status text
   */
  mapIndicatorToCroatian(indicator) {
    const statusMap = {
      'none': 'Sve sustavi rade normalno',
      'minor': 'Manji problemi u radu',
      'major': 'Značajni problemi u radu',
      'critical': 'Kritični problemi - servis nije dostupan',
      'unknown': 'Status nepoznat'
    };

    return statusMap[indicator] || statusMap['unknown'];
  }
}

/**
 * External Service Manager
 * Manages caching and fetching of external service statuses
 */
class ExternalServiceManager {
  constructor() {
    this.services = {
      github: new GitHubStatusService()
    };
    this.cacheExpiryMinutes = externalConfig.cacheExpiryMinutes;
  }

  /**
   * Get status for all external services
   * Uses cache if available and not expired
   * 
   * @returns {Promise<Array>} Array of service status objects
   */
  async getAllStatuses() {
    const statuses = [];

    for (const [key, service] of Object.entries(this.services)) {
      try {
        // Check cache first
        const cachedStatus = await this.getCachedStatus(service.serviceName);
        
        if (cachedStatus) {
          statuses.push(cachedStatus);
        } else {
          // Fetch fresh status
          const status = await service.fetchStatus();
          const statusObject = {
            serviceName: service.serviceName,
            indicator: status.indicator,
            description: status.description,
            lastChecked: status.lastUpdated,
            error: status.error || false
          };

          // Cache the status
          await this.cacheStatus(statusObject);
          statuses.push(statusObject);
        }
      } catch (error) {
        console.error(`Error getting status for ${service.serviceName}:`, error);
        
        // Add error status
        statuses.push({
          serviceName: service.serviceName,
          indicator: 'unknown',
          description: 'Greška pri dohvaćanju statusa',
          lastChecked: new Date().toISOString(),
          error: true
        });
      }
    }

    return statuses;
  }

  /**
   * Get status for a specific service
   * @param {string} serviceName - Name of the service (e.g., 'GitHub')
   * @returns {Promise<Object|null>} Service status or null if not found
   */
  async getServiceStatus(serviceName) {
    const service = Object.values(this.services).find(s => s.serviceName === serviceName);
    
    if (!service) {
      return null;
    }

    // Check cache first
    const cachedStatus = await this.getCachedStatus(serviceName);
    
    if (cachedStatus) {
      return cachedStatus;
    }

    // Fetch fresh status
    const status = await service.fetchStatus();
    const statusObject = {
      serviceName: service.serviceName,
      indicator: status.indicator,
      description: status.description,
      lastChecked: status.lastUpdated,
      error: status.error || false
    };

    // Cache the status
    await this.cacheStatus(statusObject);
    
    return statusObject;
  }

  /**
   * Get cached status from database
   * @param {string} serviceName - Name of the service
   * @returns {Promise<Object|null>} Cached status or null if expired/not found
   */
  async getCachedStatus(serviceName) {
    try {
      const { data, error } = await supabase
        .from('external_service_status')
        .select('*')
        .eq('service_name', serviceName)
        .gte('cached_until', new Date().toISOString())
        .single();

      if (error || !data) {
        return null;
      }

      return {
        serviceName: data.service_name,
        indicator: data.status,
        description: data.status_data?.description || 'Status nepoznat',
        lastChecked: data.last_checked_at,
        error: data.status_data?.error || false
      };
    } catch (error) {
      console.error('Error fetching cached status:', error);
      return null;
    }
  }

  /**
   * Cache service status in database
   * @param {Object} statusObject - Status object to cache
   * @returns {Promise<void>}
   */
  async cacheStatus(statusObject) {
    try {
      const cachedUntil = new Date();
      cachedUntil.setMinutes(cachedUntil.getMinutes() + this.cacheExpiryMinutes);

      const { error } = await supabase
        .from('external_service_status')
        .upsert({
          service_name: statusObject.serviceName,
          status: statusObject.indicator,
          status_data: {
            description: statusObject.description,
            error: statusObject.error
          },
          last_checked_at: statusObject.lastChecked,
          cached_until: cachedUntil.toISOString()
        }, {
          onConflict: 'service_name'
        });

      if (error) {
        console.error('Error caching status:', error);
      }
    } catch (error) {
      console.error('Error caching status:', error);
    }
  }

  /**
   * Force refresh status for a service (bypass cache)
   * @param {string} serviceName - Name of the service
   * @returns {Promise<Object|null>} Fresh service status
   */
  async refreshServiceStatus(serviceName) {
    const service = Object.values(this.services).find(s => s.serviceName === serviceName);
    
    if (!service) {
      return null;
    }

    const status = await service.fetchStatus();
    const statusObject = {
      serviceName: service.serviceName,
      indicator: status.indicator,
      description: status.description,
      lastChecked: status.lastUpdated,
      error: status.error || false
    };

    // Update cache
    await this.cacheStatus(statusObject);
    
    return statusObject;
  }
}

// Export singleton instance
export const externalServiceManager = new ExternalServiceManager();

// Export class for testing
export { GitHubStatusService, ExternalServiceManager };
