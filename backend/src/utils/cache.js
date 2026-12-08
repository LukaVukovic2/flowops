/**
 * In-Memory Cache Utility
 * Simple caching mechanism to reduce database queries
 * For production, consider using Redis for distributed caching
 * 
 * Performance optimization: Requirement 36.2
 */

import { trackQuery } from './performance.js';

class Cache {
  constructor() {
    this.store = new Map();
  }

  /**
   * Set a cache entry with TTL (time to live)
   * @param {string} key - Cache key
   * @param {*} value - Value to cache
   * @param {number} ttlMs - Time to live in milliseconds
   */
  set(key, value, ttlMs) {
    const expiry = Date.now() + ttlMs;
    this.store.set(key, {
      value,
      expiry
    });
  }

  /**
   * Get a cache entry if it exists and is not expired
   * @param {string} key - Cache key
   * @returns {*} Cached value or null if not found or expired
   */
  get(key) {
    const entry = this.store.get(key);
    
    if (!entry) {
      return null;
    }

    // Check if expired
    if (Date.now() > entry.expiry) {
      this.store.delete(key);
      return null;
    }

    return entry.value;
  }

  /**
   * Check if a cache entry exists and is not expired
   * @param {string} key - Cache key
   * @returns {boolean} True if entry exists and is valid
   */
  has(key) {
    return this.get(key) !== null;
  }

  /**
   * Delete a cache entry
   * @param {string} key - Cache key
   */
  delete(key) {
    this.store.delete(key);
  }

  /**
   * Clear all cache entries
   */
  clear() {
    this.store.clear();
  }

  /**
   * Clean up expired entries
   * Should be called periodically to free memory
   */
  cleanup() {
    const now = Date.now();
    for (const [key, entry] of this.store.entries()) {
      if (now > entry.expiry) {
        this.store.delete(key);
      }
    }
  }

  /**
   * Get cache statistics
   * @returns {Object} Cache stats
   */
  getStats() {
    let expired = 0;
    const now = Date.now();
    
    for (const entry of this.store.values()) {
      if (now > entry.expiry) {
        expired++;
      }
    }

    return {
      total: this.store.size,
      expired,
      active: this.store.size - expired
    };
  }
}

// Create singleton instance
const cache = new Cache();

// Cleanup expired entries every 5 minutes
setInterval(() => {
  cache.cleanup();
}, 5 * 60 * 1000);

export default cache;

/**
 * Helper function to wrap a database query with caching
 * @param {string} key - Cache key
 * @param {Function} queryFn - Async function that returns the data
 * @param {number} ttlMs - Cache TTL in milliseconds
 * @returns {Promise<*>} Cached or fresh data
 */
export async function cachedQuery(key, queryFn, ttlMs) {
  const startTime = Date.now();
  
  // Check cache first
  const cached = cache.get(key);
  if (cached !== null) {
    const duration = Date.now() - startTime;
    trackQuery(key, duration, true); // Track as cached query
    return cached;
  }

  // Execute query
  const result = await queryFn();
  const duration = Date.now() - startTime;
  trackQuery(key, duration, false); // Track as fresh query
  
  // Store in cache
  cache.set(key, result, ttlMs);
  
  return result;
}

/**
 * Invalidate cache entries matching a pattern
 * Useful for invalidating related cache entries when data changes
 * @param {string} pattern - Pattern to match (simple string contains)
 */
export function invalidatePattern(pattern) {
  const keysToDelete = [];
  
  for (const key of cache.store.keys()) {
    if (key.includes(pattern)) {
      keysToDelete.push(key);
    }
  }
  
  keysToDelete.forEach(key => cache.delete(key));
}
