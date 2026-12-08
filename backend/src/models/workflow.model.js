/**
 * Workflow Model
 * Data access layer for workflow automation rules
 * Requirements: 4.1, 4.6
 */

import supabase from '../config/database.js';
import logger from '../utils/logger.js';

// Valid enum values from database schema
const VALID_TRIGGER_TYPES = [
  'ticket_created',
  'ticket_status_changed',
  'time_scheduled',
  'external_status_changed'
];

const VALID_ACTION_TYPES = [
  'send_notification',
  'update_ticket_status',
  'assign_technician',
  'create_announcement'
];

/**
 * Create a new workflow rule
 * @param {Object} workflowData - Workflow rule information
 * @param {string} workflowData.name - Workflow name
 * @param {string} workflowData.description - Workflow description (optional)
 * @param {boolean} workflowData.isEnabled - Whether workflow is enabled (default: true)
 * @param {string} workflowData.triggerType - Trigger type
 * @param {Object} workflowData.triggerConfig - Trigger configuration
 * @param {Array} workflowData.actions - Array of actions to execute
 * @param {string} workflowData.createdBy - User ID who created the workflow
 * @returns {Promise<Object>} Created workflow rule
 */
export async function createWorkflow(workflowData) {
  const {
    name,
    description,
    isEnabled = true,
    triggerType,
    triggerConfig,
    actions,
    createdBy,
  } = workflowData;

  // Validate required fields
  if (!name || !triggerType || !triggerConfig || !actions || !createdBy) {
    throw new Error('Name, triggerType, triggerConfig, actions, and createdBy are required fields');
  }

  // Validate trigger type
  if (!VALID_TRIGGER_TYPES.includes(triggerType)) {
    throw new Error(
      `Invalid trigger type: ${triggerType}. Must be one of: ${VALID_TRIGGER_TYPES.join(', ')}`
    );
  }

  // Validate actions array
  if (!Array.isArray(actions) || actions.length === 0) {
    throw new Error('Actions must be a non-empty array');
  }

  // Validate each action type
  for (const action of actions) {
    if (!action.type || !VALID_ACTION_TYPES.includes(action.type)) {
      throw new Error(
        `Invalid action type: ${action.type}. Must be one of: ${VALID_ACTION_TYPES.join(', ')}`
      );
    }
  }

  // Check for circular dependencies
  await validateNoCircularDependencies(triggerType, triggerConfig, actions);

  const { data, error } = await supabase
    .from('workflow_rules')
    .insert([
      {
        name,
        description: description || null,
        is_enabled: isEnabled,
        trigger_type: triggerType,
        trigger_config: triggerConfig,
        actions: actions,
        created_by: createdBy,
      },
    ])
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to create workflow: ${error.message}`);
  }

  return data;
}

/**
 * Get workflow rule by ID
 * @param {string} workflowId - Workflow UUID
 * @returns {Promise<Object|null>} Workflow or null if not found
 */
export async function getWorkflowById(workflowId) {
  const { data, error } = await supabase
    .from('workflow_rules')
    .select('*')
    .eq('id', workflowId)
    .single();

  if (error) {
    if (error.code === 'PGRST116') {
      // No rows returned
      return null;
    }
    throw new Error(`Failed to get workflow: ${error.message}`);
  }

  return data;
}

/**
 * Get all workflow rules
 * @returns {Promise<Array>} Array of workflow rules
 */
export async function getAllWorkflows() {
  const { data, error } = await supabase
    .from('workflow_rules')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(`Failed to get workflows: ${error.message}`);
  }

  // Sort by priority if the column exists (check if any workflow has a numeric priority)
  if (data && data.length > 0) {
    const hasPriority = data.some(w => typeof w.priority === 'number');
    
    if (hasPriority) {
      data.sort((a, b) => {
        const priorityA = typeof a.priority === 'number' ? a.priority : 999999;
        const priorityB = typeof b.priority === 'number' ? b.priority : 999999;
        
        if (priorityA !== priorityB) {
          return priorityA - priorityB; // Lower number = higher priority
        }
        return new Date(b.created_at) - new Date(a.created_at);
      });
      
      logger.info(`Workflows sorted by priority. First workflow: ${data[0].name} (priority: ${data[0].priority})`);
    }
  }

  return data;
}

/**
 * Update workflow rule
 * @param {string} workflowId - Workflow UUID
 * @param {Object} updates - Fields to update
 * @returns {Promise<Object>} Updated workflow
 */
export async function updateWorkflow(workflowId, updates) {
  // Extract allowed fields for update
  const allowedFields = [
    'name',
    'description',
    'is_enabled',
    'trigger_type',
    'trigger_config',
    'actions',
  ];

  const updateData = {};

  for (const field of allowedFields) {
    if (updates[field] !== undefined) {
      // Validate trigger_type if being updated
      if (field === 'trigger_type' && updates[field]) {
        if (!VALID_TRIGGER_TYPES.includes(updates[field])) {
          throw new Error(
            `Invalid trigger type: ${updates[field]}. Must be one of: ${VALID_TRIGGER_TYPES.join(', ')}`
          );
        }
      }

      // Validate actions if being updated
      if (field === 'actions' && updates[field]) {
        if (!Array.isArray(updates[field]) || updates[field].length === 0) {
          throw new Error('Actions must be a non-empty array');
        }

        for (const action of updates[field]) {
          if (!action.type || !VALID_ACTION_TYPES.includes(action.type)) {
            throw new Error(
              `Invalid action type: ${action.type}. Must be one of: ${VALID_ACTION_TYPES.join(', ')}`
            );
          }
        }
      }

      updateData[field] = updates[field];
    }
  }

  // Check if there are any updates
  if (Object.keys(updateData).length === 0) {
    throw new Error('No valid fields to update');
  }

  // Check for circular dependencies if trigger or actions are being updated
  if (updateData.trigger_type || updateData.trigger_config || updateData.actions) {
    const existing = await getWorkflowById(workflowId);
    const triggerType = updateData.trigger_type || existing.trigger_type;
    const triggerConfig = updateData.trigger_config || existing.trigger_config;
    const actions = updateData.actions || existing.actions;

    await validateNoCircularDependencies(triggerType, triggerConfig, actions);
  }

  // updated_at is automatically handled by the trigger
  const { data, error } = await supabase
    .from('workflow_rules')
    .update(updateData)
    .eq('id', workflowId)
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to update workflow: ${error.message}`);
  }

  return data;
}

/**
 * Delete workflow rule
 * @param {string} workflowId - Workflow UUID
 * @returns {Promise<boolean>} Success status
 */
export async function deleteWorkflow(workflowId) {
  const { error } = await supabase
    .from('workflow_rules')
    .delete()
    .eq('id', workflowId);

  if (error) {
    throw new Error(`Failed to delete workflow: ${error.message}`);
  }

  return true;
}

/**
 * Toggle workflow enabled status
 * @param {string} workflowId - Workflow UUID
 * @param {boolean} isEnabled - New enabled status
 * @returns {Promise<Object>} Updated workflow
 */
export async function toggleWorkflow(workflowId, isEnabled) {
  // Get current workflow to verify it exists
  const workflow = await getWorkflowById(workflowId);

  if (!workflow) {
    throw new Error('Workflow not found');
  }

  // Update is_enabled to the specified value
  const { data, error } = await supabase
    .from('workflow_rules')
    .update({ is_enabled: isEnabled })
    .eq('id', workflowId)
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to toggle workflow: ${error.message}`);
  }

  return data;
}

/**
 * Get workflow executions for a specific workflow
 * @param {string} workflowId - Workflow UUID
 * @param {Object} options - Options for filtering
 * @param {number} options.limit - Maximum number of executions to return
 * @returns {Promise<Array>} Array of workflow executions
 */
export async function getWorkflowExecutions(workflowId, options = {}) {
  const { limit = 50 } = options;

  const { data, error } = await supabase
    .from('workflow_executions')
    .select('*')
    .eq('workflow_rule_id', workflowId)
    .order('executed_at', { ascending: false })
    .limit(limit);

  if (error) {
    throw new Error(`Failed to get workflow executions: ${error.message}`);
  }

  return data;
}

/**
 * Validate that workflow does not create circular dependencies
 * Requirements: 4.8 - Prevent circular dependencies
 * 
 * Circular dependency occurs when:
 * - A workflow triggered by ticket_status_changed has an action update_ticket_status
 *   that could trigger itself
 * 
 * @param {string} triggerType - Trigger type
 * @param {Object} triggerConfig - Trigger configuration
 * @param {Array} actions - Array of actions
 * @throws {Error} If circular dependency detected
 */
async function validateNoCircularDependencies(triggerType, triggerConfig, actions) {
  // Check for direct circular dependency:
  // If triggered by ticket status change and action updates ticket status
  if (triggerType === 'ticket_status_changed') {
    const hasStatusUpdateAction = actions.some(
      (action) => action.type === 'update_ticket_status'
    );

    if (hasStatusUpdateAction) {
      // Get the target status from actions
      const statusUpdateAction = actions.find(
        (action) => action.type === 'update_ticket_status'
      );

      // If the action would change to the same status that triggers it, that's circular
      if (
        statusUpdateAction.config &&
        statusUpdateAction.config.newStatus &&
        triggerConfig.toStatus === statusUpdateAction.config.newStatus
      ) {
        throw new Error(
          'Circular dependency detected: Workflow would trigger itself by changing ticket to the same status'
        );
      }

      // Also check if there's any existing workflow that could create a loop
      const allWorkflows = await getAllWorkflows();
      const enabledWorkflows = allWorkflows.filter((w) => w.is_enabled);

      for (const existingWorkflow of enabledWorkflows) {
        if (existingWorkflow.trigger_type === 'ticket_status_changed') {
          // Check if we could create a loop:
          // New workflow: A -> B
          // Existing workflow: B -> A
          const newFromStatus = triggerConfig.fromStatus;
          const newToStatus = triggerConfig.toStatus;

          const existingFromStatus = existingWorkflow.trigger_config.fromStatus;
          const existingToStatus = existingWorkflow.trigger_config.toStatus;

          const existingHasStatusUpdate = existingWorkflow.actions.some(
            (action) => action.type === 'update_ticket_status'
          );

          if (existingHasStatusUpdate) {
            const existingStatusAction = existingWorkflow.actions.find(
              (action) => action.type === 'update_ticket_status'
            );

            const existingTargetStatus = existingStatusAction.config?.newStatus;

            // Check for loop: new triggers on A->B changing to B, existing triggers on B->? changing to A
            if (newToStatus === existingFromStatus && existingTargetStatus === newFromStatus) {
              logger.warn(
                `Potential circular dependency: New workflow ${newFromStatus}->${newToStatus}, existing workflow ${existingFromStatus}->${existingTargetStatus}`
              );
              throw new Error(
                'Circular dependency detected: This workflow would create a loop with existing workflow'
              );
            }
          }
        }
      }
    }
  }

  // Additional validation could be added here for other trigger/action combinations
}

/**
 * Get valid trigger types
 * @returns {Array<string>} Array of valid trigger types
 */
export function getValidTriggerTypes() {
  return [...VALID_TRIGGER_TYPES];
}

/**
 * Get valid action types
 * @returns {Array<string>} Array of valid action types
 */
export function getValidActionTypes() {
  return [...VALID_ACTION_TYPES];
}

/**
 * Create workflow execution log entry
 * @param {Object} executionData - Execution data
 * @param {string} executionData.workflowId - Workflow ID
 * @param {string} executionData.status - Execution status (success, failure)
 * @param {string} executionData.errorMessage - Error message if failed
 * @returns {Promise<Object>} Created execution log
 */
export async function createWorkflowExecution(executionData) {
  const { workflowId, status, errorMessage } = executionData;

  const { data, error } = await supabase
    .from('workflow_executions')
    .insert([
      {
        workflow_rule_id: workflowId,
        status,
        error_message: errorMessage || null,
        executed_at: new Date().toISOString()
      }
    ])
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to create workflow execution: ${error.message}`);
  }

  return data;
}

/**
 * Update workflow priority
 * @param {string} workflowId - Workflow UUID
 * @param {number} priority - New priority value (lower = higher priority)
 * @returns {Promise<Object>} Updated workflow
 */
export async function updateWorkflowPriority(workflowId, priority) {
  // First check if priority column exists by trying to select it
  const { data: testData, error: testError } = await supabase
    .from('workflow_rules')
    .select('priority')
    .limit(1);

  // If the column doesn't exist, return the workflow without updating
  if (testError && testError.message.includes('column')) {
    logger.warn('Priority column does not exist yet. Skipping priority update.');
    const workflow = await getWorkflowById(workflowId);
    return workflow;
  }

  const { data, error } = await supabase
    .from('workflow_rules')
    .update({ priority })
    .eq('id', workflowId)
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to update workflow priority: ${error.message}`);
  }

  return data;
}
