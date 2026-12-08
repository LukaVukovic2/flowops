/**
 * Workflow Service
 * API client for workflow automation operations
 * Requirements: 4.1, 4.6, 4.9, 4.10
 */

import apiClient from './api.js';

/**
 * Get all workflow rules
 * @returns {Promise<Object>} Workflow rules list
 */
export const getWorkflows = async () => {
  const response = await apiClient.get('/workflows');
  return response.data;
};

/**
 * Get single workflow rule by ID
 * @param {string} id - Workflow rule ID
 * @returns {Promise<Object>} Workflow rule details
 */
export const getWorkflowById = async (id) => {
  const response = await apiClient.get(`/workflows/${id}`);
  return response.data;
};

/**
 * Create new workflow rule
 * @param {Object} workflowData - Workflow rule data
 * @returns {Promise<Object>} Created workflow rule
 */
export const createWorkflow = async (workflowData) => {
  const response = await apiClient.post('/workflows', workflowData);
  return response.data;
};

/**
 * Update existing workflow rule
 * @param {string} id - Workflow rule ID
 * @param {Object} workflowData - Updated workflow rule data
 * @returns {Promise<Object>} Updated workflow rule
 */
export const updateWorkflow = async (id, workflowData) => {
  const response = await apiClient.put(`/workflows/${id}`, workflowData);
  return response.data;
};

/**
 * Delete workflow rule
 * @param {string} id - Workflow rule ID
 * @returns {Promise<void>}
 */
export const deleteWorkflow = async (id) => {
  await apiClient.delete(`/workflows/${id}`);
};

/**
 * Toggle workflow rule enabled status
 * @param {string} id - Workflow rule ID
 * @param {boolean} isEnabled - New enabled status
 * @returns {Promise<Object>} Updated workflow rule
 */
export const toggleWorkflow = async (id, isEnabled) => {
  const response = await apiClient.patch(`/workflows/${id}/toggle`, { isEnabled });
  return response.data;
};

/**
 * Test workflow rule (dry-run)
 * @param {string} id - Workflow rule ID
 * @param {Object} testData - Optional test data
 * @returns {Promise<Object>} Test execution results
 */
export const testWorkflow = async (id, testData = {}) => {
  const response = await apiClient.post(`/workflows/${id}/test`, { testData });
  return response.data;
};

/**
 * Get execution history for a workflow rule
 * @param {string} id - Workflow rule ID
 * @param {Object} params - Query parameters (page, limit)
 * @returns {Promise<Object>} Execution history with pagination
 */
export const getWorkflowExecutions = async (id, params = {}) => {
  const queryParams = new URLSearchParams();
  
  if (params.page) queryParams.append('page', params.page);
  if (params.limit) queryParams.append('limit', params.limit);
  
  const response = await apiClient.get(`/workflows/${id}/executions?${queryParams.toString()}`);
  return response.data;
};

export default {
  getWorkflows,
  getWorkflowById,
  createWorkflow,
  updateWorkflow,
  deleteWorkflow,
  toggleWorkflow,
  testWorkflow,
  getWorkflowExecutions
};


/**
 * Update workflow priorities (batch update)
 * @param {Array} workflows - Array of {id, priority} objects
 * @returns {Promise<Object>} Updated workflows
 */
export const updateWorkflowPriorities = async (workflows) => {
  const response = await apiClient.patch('/workflows/reorder', { workflows });
  return response.data;
};
