/**
 * Audit Service
 * Handles API calls for audit logs
 * Requirements: 16.7, 16.8, 16.9
 */

import api from './api';

/**
 * Get audit logs with filtering
 * 
 * @param {Object} filters - Filter parameters
 * @param {string} filters.userId - Filter by user ID
 * @param {string} filters.actionType - Filter by action type
 * @param {string} filters.resourceType - Filter by resource type
 * @param {string} filters.fromDate - Filter from date (ISO string)
 * @param {string} filters.toDate - Filter to date (ISO string)
 * @param {number} filters.page - Page number
 * @param {number} filters.limit - Items per page
 * @returns {Promise<Object>} Audit logs with pagination
 */
export const getAuditLogs = async (filters = {}) => {
  const params = new URLSearchParams();
  
  if (filters.userId) params.append('userId', filters.userId);
  if (filters.actionType) params.append('actionType', filters.actionType);
  if (filters.resourceType) params.append('resourceType', filters.resourceType);
  if (filters.fromDate) params.append('fromDate', filters.fromDate);
  if (filters.toDate) params.append('toDate', filters.toDate);
  if (filters.page) params.append('page', filters.page);
  if (filters.limit) params.append('limit', filters.limit);

  const queryString = params.toString();
  const url = `/audit-logs${queryString ? `?${queryString}` : ''}`;
  
  const response = await api.get(url);
  return response.data;
};

/**
 * Get list of all users for filtering
 * 
 * @returns {Promise<Array>} List of users
 */
export const getUsers = async () => {
  const response = await api.get('/users');
  return response.data.users || [];
};
