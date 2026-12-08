/**
 * Workflows Controller
 * Handles HTTP requests for workflow automation management
 * Requirements: 4.1, 4.6, 4.9, 4.10
 */

import * as workflowModel from '../models/workflow.model.js';
import * as ticketModel from '../models/ticket.model.js';
import logger from '../utils/logger.js';

/**
 * Transform workflow object from snake_case to camelCase
 * @param {Object} workflow - Workflow from database
 * @returns {Object} Transformed workflow
 */
function transformWorkflow(workflow) {
  if (!workflow) return null;
  
  return {
    id: workflow.id,
    name: workflow.name,
    description: workflow.description,
    isEnabled: workflow.is_enabled,
    priority: workflow.priority !== undefined ? workflow.priority : 100,
    triggerType: workflow.trigger_type,
    triggerConfig: workflow.trigger_config,
    actions: workflow.actions,
    createdBy: workflow.created_by,
    createdAt: workflow.created_at,
    updatedAt: workflow.updated_at
  };
}

/**
 * GET /api/v1/workflows
 * Get all workflow rules
 * Requirements: 4.1, 4.6
 * Access: Administrator
 */
export async function getWorkflows(req, res) {
  try {
    const workflows = await workflowModel.getAllWorkflows();
    const transformedWorkflows = workflows.map(transformWorkflow);
    res.json({ workflows: transformedWorkflows });
  } catch (error) {
    logger.error('Error fetching workflows:', error);
    res.status(500).json({
      error: {
        code: 'SERVER_ERROR',
        message: 'Greška pri dohvaćanju workflow pravila',
      },
    });
  }
}

/**
 * GET /api/v1/workflows/:id
 * Get a single workflow rule by ID
 * Requirements: 4.10
 * Access: Administrator
 */
export async function getWorkflowById(req, res) {
  try {
    const { id } = req.params;

    const workflow = await workflowModel.getWorkflowById(id);

    if (!workflow) {
      return res.status(404).json({
        error: {
          code: 'NOT_FOUND',
          message: 'Workflow pravilo nije pronađeno',
        },
      });
    }

    res.json(transformWorkflow(workflow));
  } catch (error) {
    logger.error('Error fetching workflow:', error);
    res.status(500).json({
      error: {
        code: 'SERVER_ERROR',
        message: 'Greška pri dohvaćanju workflow pravila',
      },
    });
  }
}

/**
 * POST /api/v1/workflows
 * Create a new workflow rule
 * Requirements: 4.1
 * Access: Administrator
 */
export async function createWorkflow(req, res) {
  try {
    const { name, description, isEnabled, triggerType, triggerConfig, actions } = req.body;

    const workflowData = {
      name,
      description,
      isEnabled,
      triggerType,
      triggerConfig,
      actions,
      createdBy: req.user.userId,
    };

    const workflow = await workflowModel.createWorkflow(workflowData);

    logger.info(`Workflow created: ${workflow.id} by user ${req.user.userId}`);

    res.status(201).json(transformWorkflow(workflow));
  } catch (error) {
    logger.error('Error creating workflow:', error);

    // Handle validation errors
    if (
      error.message.includes('required') ||
      error.message.includes('Invalid') ||
      error.message.includes('must be')
    ) {
      return res.status(400).json({
        error: {
          code: 'VALIDATION_ERROR',
          message: error.message,
        },
      });
    }

    res.status(500).json({
      error: {
        code: 'SERVER_ERROR',
        message: 'Greška pri stvaranju workflow pravila',
      },
    });
  }
}

/**
 * PUT /api/v1/workflows/:id
 * Update a workflow rule
 * Requirements: 4.1
 * Access: Administrator
 */
export async function updateWorkflow(req, res) {
  try {
    const { id } = req.params;
    const updates = req.body;

    // Check if workflow exists
    const existingWorkflow = await workflowModel.getWorkflowById(id);
    if (!existingWorkflow) {
      return res.status(404).json({
        error: {
          code: 'NOT_FOUND',
          message: 'Workflow pravilo nije pronađeno',
        },
      });
    }

    // Convert camelCase to snake_case for model function
    const modelUpdates = {};
    if (updates.name !== undefined) modelUpdates.name = updates.name;
    if (updates.description !== undefined) modelUpdates.description = updates.description;
    if (updates.isEnabled !== undefined) modelUpdates.is_enabled = updates.isEnabled;
    if (updates.triggerType !== undefined) modelUpdates.trigger_type = updates.triggerType;
    if (updates.triggerConfig !== undefined) modelUpdates.trigger_config = updates.triggerConfig;
    if (updates.actions !== undefined) modelUpdates.actions = updates.actions;

    const updatedWorkflow = await workflowModel.updateWorkflow(id, modelUpdates);

    logger.info(`Workflow updated: ${id} by user ${req.user.userId}`);

    res.json(transformWorkflow(updatedWorkflow));
  } catch (error) {
    logger.error('Error updating workflow:', error);

    // Handle validation errors
    if (
      error.message.includes('Invalid') ||
      error.message.includes('No valid fields') ||
      error.message.includes('must be')
    ) {
      return res.status(400).json({
        error: {
          code: 'VALIDATION_ERROR',
          message: error.message,
        },
      });
    }

    res.status(500).json({
      error: {
        code: 'SERVER_ERROR',
        message: 'Greška pri ažuriranju workflow pravila',
      },
    });
  }
}

/**
 * DELETE /api/v1/workflows/:id
 * Delete a workflow rule
 * Requirements: 4.1
 * Access: Administrator
 */
export async function deleteWorkflow(req, res) {
  try {
    const { id } = req.params;

    // Check if workflow exists
    const existingWorkflow = await workflowModel.getWorkflowById(id);
    if (!existingWorkflow) {
      return res.status(404).json({
        error: {
          code: 'NOT_FOUND',
          message: 'Workflow pravilo nije pronađeno',
        },
      });
    }

    await workflowModel.deleteWorkflow(id);

    logger.info(`Workflow deleted: ${id} by user ${req.user.userId}`);

    res.status(204).send();
  } catch (error) {
    logger.error('Error deleting workflow:', error);

    res.status(500).json({
      error: {
        code: 'SERVER_ERROR',
        message: 'Greška pri brisanju workflow pravila',
      },
    });
  }
}

/**
 * PATCH /api/v1/workflows/:id/toggle
 * Toggle workflow rule enabled status
 * Requirements: 4.6
 * Access: Administrator
 */
export async function toggleWorkflow(req, res) {
  try {
    const { id } = req.params;
    const { isEnabled } = req.body;

    // Check if workflow exists
    const existingWorkflow = await workflowModel.getWorkflowById(id);
    if (!existingWorkflow) {
      return res.status(404).json({
        error: {
          code: 'NOT_FOUND',
          message: 'Workflow pravilo nije pronađeno',
        },
      });
    }

    const updatedWorkflow = await workflowModel.toggleWorkflow(id, isEnabled);

    logger.info(`Workflow toggled: ${id} to ${isEnabled} by user ${req.user.userId}`);

    res.json(transformWorkflow(updatedWorkflow));
  } catch (error) {
    logger.error('Error toggling workflow:', error);

    res.status(500).json({
      error: {
        code: 'SERVER_ERROR',
        message: 'Greška pri promjeni statusa workflow pravila',
      },
    });
  }
}

/**
 * POST /api/v1/workflows/:id/test
 * Test workflow rule without activating (dry-run)
 * Requirements: 4.9
 * Access: Administrator
 */
export async function testWorkflow(req, res) {
  try {
    const { id } = req.params;
    const { testData } = req.body;

    // Check if workflow exists
    const workflow = await workflowModel.getWorkflowById(id);
    if (!workflow) {
      return res.status(404).json({
        error: {
          code: 'NOT_FOUND',
          message: 'Workflow pravilo nije pronađeno',
        },
      });
    }

    // Perform dry-run testing
    const logs = [];
    let actionsExecuted = 0;
    let result = 'success';

    try {
      // Simulate trigger evaluation
      logs.push(`Trigger type: ${workflow.trigger_type}`);
      logs.push(`Trigger config: ${JSON.stringify(workflow.trigger_config)}`);

      // If testData contains a ticketId, validate it exists
      if (testData?.ticketId) {
        const ticket = await ticketModel.getTicketById(testData.ticketId);
        if (!ticket) {
          logs.push(`Warning: Ticket ${testData.ticketId} not found`);
        } else {
          logs.push(`Test data: Ticket ${ticket.id} - ${ticket.title} (Status: ${ticket.status})`);
        }
      }

      // Simulate action execution
      for (let i = 0; i < workflow.actions.length; i++) {
        const action = workflow.actions[i];
        logs.push(`Action ${i + 1}: ${action.type}`);
        logs.push(`  Config: ${JSON.stringify(action.config)}`);

        // Simulate action execution based on type
        switch (action.type) {
          case 'send_notification':
            logs.push(`  Would send notification to: ${action.config.recipientRole || 'N/A'}`);
            logs.push(`  Message: ${action.config.messageTemplate || 'N/A'}`);
            break;
          case 'update_ticket_status':
            logs.push(`  Would update ticket status to: ${action.config.newStatus || 'N/A'}`);
            break;
          case 'assign_technician':
            logs.push(`  Would assign technician using strategy: ${action.config.assignmentStrategy || 'N/A'}`);
            break;
          case 'create_announcement':
            logs.push(`  Would create announcement: ${action.config.announcementTitle || 'N/A'}`);
            break;
          default:
            logs.push(`  Unknown action type: ${action.type}`);
        }

        actionsExecuted++;
      }

      logs.push(`Dry-run completed successfully`);
    } catch (testError) {
      result = 'failure';
      logs.push(`Error during dry-run: ${testError.message}`);
    }

    logger.info(`Workflow tested: ${id} by user ${req.user.userId}, result: ${result}`);

    res.json({
      result,
      actionsExecuted,
      logs,
    });
  } catch (error) {
    logger.error('Error testing workflow:', error);

    res.status(500).json({
      error: {
        code: 'SERVER_ERROR',
        message: 'Greška pri testiranju workflow pravila',
      },
    });
  }
}

/**
 * GET /api/v1/workflows/:id/executions
 * Get execution history for a workflow rule
 * Requirements: 4.10
 * Access: Administrator
 */
export async function getWorkflowExecutions(req, res) {
  try {
    const { id } = req.params;
    const { page, limit } = req.query;

    // Check if workflow exists
    const workflow = await workflowModel.getWorkflowById(id);
    if (!workflow) {
      return res.status(404).json({
        error: {
          code: 'NOT_FOUND',
          message: 'Workflow pravilo nije pronađeno',
        },
      });
    }

    const result = await workflowModel.getWorkflowExecutions(id, {
      page: parseInt(page) || 1,
      limit: parseInt(limit) || 20,
    });

    res.json(result);
  } catch (error) {
    logger.error('Error fetching workflow executions:', error);

    res.status(500).json({
      error: {
        code: 'SERVER_ERROR',
        message: 'Greška pri dohvaćanju povijesti izvršavanja workflow pravila',
      },
    });
  }
}


/**
 * PATCH /api/v1/workflows/reorder
 * Update workflow priorities (batch update)
 * Requirements: Workflow prioritization for overlapping rules
 * Access: Administrator
 */
export async function updateWorkflowPriorities(req, res) {
  try {
    const { workflows } = req.body;

    if (!workflows || !Array.isArray(workflows)) {
      return res.status(400).json({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'workflows array is required',
        },
      });
    }

    // Update each workflow priority
    const updatePromises = workflows.map(({ id, priority }) =>
      workflowModel.updateWorkflowPriority(id, priority)
    );

    await Promise.all(updatePromises);

    logger.info(`Workflow priorities updated by user ${req.user.userId}`);

    // Return updated workflows
    const updatedWorkflows = await workflowModel.getAllWorkflows();
    const transformedWorkflows = updatedWorkflows.map(transformWorkflow);

    res.json({ workflows: transformedWorkflows });
  } catch (error) {
    logger.error('Error updating workflow priorities:', error);

    res.status(500).json({
      error: {
        code: 'SERVER_ERROR',
        message: 'Greška pri ažuriranju prioriteta workflow pravila',
      },
    });
  }
}
