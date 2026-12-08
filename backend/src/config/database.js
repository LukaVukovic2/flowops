/**
 * Database Configuration
 * Configures Supabase client for database operations with performance optimizations
 */

import { createClient } from '@supabase/supabase-js';
import ws from 'ws';
import dotenv from 'dotenv';

dotenv.config();

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  throw new Error('Missing Supabase configuration. Please check SUPABASE_URL and SUPABASE_SERVICE_KEY in .env file');
}

// Create Supabase client with service role key for backend operations
// Performance optimization: Configure for optimal connection pooling and performance
export const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  },
  realtime: {
    transport: ws
  },
  db: {
    schema: 'public'
  },
  global: {
    headers: {
      'X-Client-Info': 'flowops-backend',
      // Enable compression for API responses
      'Accept-Encoding': 'gzip, deflate'
    },
    // Performance: Set fetch timeout to prevent hanging requests
    fetch: async (url, options = {}) => {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 10000); // 10 second timeout
      
      try {
        const response = await fetch(url, {
          ...options,
          signal: controller.signal
        });
        clearTimeout(timeout);
        return response;
      } catch (error) {
        clearTimeout(timeout);
        throw error;
      }
    }
  }
});

/**
 * Query performance helper - Select only specific columns to reduce data transfer
 * This helps avoid over-fetching data from the database
 * 
 * @param {string} table - Table name
 * @param {Array<string>} columns - Array of column names to select
 * @returns {Object} Supabase query builder
 */
export function selectOptimized(table, columns) {
  return supabase.from(table).select(columns.join(', '));
}

/**
 * Batch query helper - Execute multiple queries in parallel for better performance
 * Use this to avoid N+1 query problems
 * 
 * @param {Array<Promise>} queries - Array of query promises
 * @returns {Promise<Array>} Results from all queries
 */
export async function batchQueries(queries) {
  try {
    const results = await Promise.all(queries);
    return results;
  } catch (error) {
    throw new Error(`Batch query failed: ${error.message}`);
  }
}

/**
 * Execute a query with performance timing
 * Useful for monitoring slow queries
 * 
 * @param {string} queryName - Name of the query for logging
 * @param {Function} queryFn - Async function that executes the query
 * @returns {Promise<*>} Query result
 */
export async function timedQuery(queryName, queryFn) {
  const startTime = Date.now();
  try {
    const result = await queryFn();
    const duration = Date.now() - startTime;
    
    // Log slow queries (>1000ms)
    if (duration > 1000) {
      console.warn(`Slow query detected: ${queryName} took ${duration}ms`);
    }
    
    return result;
  } catch (error) {
    const duration = Date.now() - startTime;
    console.error(`Query failed: ${queryName} (${duration}ms)`, error.message);
    throw error;
  }
}

/**
 * Count query optimization - Use head: true to avoid fetching data
 * Much faster than fetching all rows just to count them
 * 
 * @param {string} table - Table name
 * @param {Object} filters - Optional filters to apply
 * @returns {Promise<number>} Count of matching rows
 */
export async function countOptimized(table, filters = {}) {
  let query = supabase
    .from(table)
    .select('*', { count: 'exact', head: true });
  
  // Apply filters if provided
  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      query = query.eq(key, value);
    }
  });
  
  const { count, error } = await query;
  
  if (error) {
    throw new Error(`Count query failed: ${error.message}`);
  }
  
  return count || 0;
}

// Test database connection
export async function testConnection() {
  try {
    // Try to query system tables instead of application tables
    const { data, error } = await supabase
      .from('information_schema.tables')
      .select('table_name')
      .limit(1);
    
    if (error) {
      // If we get a permission error or schema error, try a simpler test
      // Just check if we can make a request to Supabase
      const { error: healthError } = await supabase.rpc('version');
      
      if (healthError && healthError.code === 'PGRST202') {
        // Function not found is actually good - means we can connect
        console.log('✓ Database connection successful');
        return true;
      }
      
      console.error('Database connection test failed:', error.message);
      return false;
    }
    
    console.log('✓ Database connection successful');
    return true;
  } catch (error) {
    console.error('Database connection error:', error.message);
    return false;
  }
}

export default supabase;
