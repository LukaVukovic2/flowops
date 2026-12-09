/**
 * Workflow Executor Service
 * Executes workflow rules based on triggers
 * Requirements: 4.1, 4.6, 4.9
 */

import * as workflowModel from '../models/workflow.model.js';
import * as ticketModel from '../models/ticket.model.js';
import * as userModel from '../models/user.model.js';
import * as announcementModel from '../models/announcement.model.js';
import * as ticketHistoryModel from '../models/ticketHistory.model.js';
import logger from '../utils/logger.js';

/**
 * Execute workflows for a ticket_created trigger
 * @param {Object} ticket - The created ticket
 * @returns {Promise<Array>} Array of execution results
 */
export async function executeTicketCreatedWorkflows(ticket) {
  try {
    // Get all enabled workflows with ticket_created trigger (already sorted by priority)
    const workflows = await workflowModel.getAllWorkflows();
    const matchingWorkflows = workflows.filter(
      wf => wf.is_enabled && wf.trigger_type === 'ticket_created'
    );

    logger.info(`Found ${matchingWorkflows.length} matching workflows for ticket_created`, {
      workflows: matchingWorkflows.map(w => ({ 
        id: w.id, 
        name: w.name, 
        priority: w.priority 
      }))
    });

    const results = [];
    let workflowExecuted = false;

    for (const workflow of matchingWorkflows) {
      try {
        // Check if trigger config matches ticket
        if (shouldExecuteWorkflow(workflow, ticket)) {
          logger.info(`Executing workflow: ${workflow.name} (priority: ${workflow.priority})`);
          const result = await executeWorkflow(workflow, { ticket });
          results.push(result);
          
          // Log execution
          await logWorkflowExecution(workflow.id, 'success', null);
          
          // Mark that a workflow was executed
          workflowExecuted = true;
          
          // Stop after first successful match (highest priority wins)
          logger.info(`Workflow executed successfully. Stopping further workflow execution (priority-based).`);
          break;
        } else {
          logger.info(`Workflow ${workflow.name} did not match trigger config`);
        }
      } catch (error) {
        logger.error(`Failed to execute workflow ${workflow.id}:`, error);
        await logWorkflowExecution(workflow.id, 'failure', error.message);
        results.push({
          workflowId: workflow.id,
          success: false,
          error: error.message
        });
        // Don't break on error - try next workflow
      }
    }

    if (!workflowExecuted) {
      logger.info('No workflows matched the trigger conditions');
    }

    return results;
  } catch (error) {
    logger.error('Error executing ticket_created workflows:', error);
    return [];
  }
}

/**
 * Check if workflow should execute based on trigger config
 * @param {Object} workflow - Workflow rule
 * @param {Object} ticket - Ticket data
 * @returns {boolean}
 */
function shouldExecuteWorkflow(workflow, ticket) {
  const config = workflow.trigger_config || {};

  // If no filters specified, execute for all tickets
  if (!config.status && !config.priority && !config.titleKeywords) {
    return true;
  }

  // Check status filter
  if (config.status && ticket.status !== config.status) {
    return false;
  }

  // Check priority filter
  if (config.priority && ticket.priority !== config.priority) {
    return false;
  }

  // Check title keywords filter
  if (config.titleKeywords) {
    const keywords = config.titleKeywords
      .split(',')
      .map(k => k.trim().toLowerCase())
      .filter(k => k.length > 0);
    
    if (keywords.length > 0) {
      const titleLower = ticket.title.toLowerCase();
      
      // Use substring matching to catch word variations (e.g., "laptop", "laptopa", "laptopu")
      // Also supports wildcards: "lap*" matches "laptop", "laptopa", etc.
      const hasKeyword = keywords.some(keyword => {
        if (keyword.includes('*')) {
          // Convert wildcard pattern to regex
          const pattern = keyword.replace(/\*/g, '.*');
          const regex = new RegExp(pattern, 'i');
          return regex.test(titleLower);
        }
        // Simple substring match
        return titleLower.includes(keyword);
      });
      
      logger.info(`Title keyword matching: "${ticket.title}" against [${keywords.join(', ')}] = ${hasKeyword}`);
      
      if (!hasKeyword) {
        return false;
      }
    }
  }

  return true;
}

/**
 * Execute a workflow's actions
 * @param {Object} workflow - Workflow rule
 * @param {Object} context - Execution context (ticket, etc.)
 * @returns {Promise<Object>} Execution result
 */
async function executeWorkflow(workflow, context) {
  logger.info(`Executing workflow ${workflow.id} (${workflow.name})`);

  const results = [];

  for (const action of workflow.actions) {
    try {
      const result = await executeAction(action, context, workflow);
      results.push({ action: action.type, success: true, result });
    } catch (error) {
      logger.error(`Failed to execute action ${action.type}:`, error);
      results.push({ action: action.type, success: false, error: error.message });
    }
  }

  return {
    workflowId: workflow.id,
    workflowName: workflow.name,
    success: true,
    actions: results
  };
}

/**
 * Execute a single action
 * @param {Object} action - Action configuration
 * @param {Object} context - Execution context
 * @param {Object} workflow - Workflow rule
 * @returns {Promise<any>} Action result
 */
async function executeAction(action, context, workflow) {
  const { type, config } = action;
  const { ticket } = context;

  switch (type) {
    case 'send_notification':
      return await executeSendNotification(config, ticket);

    case 'update_ticket_status':
      return await executeUpdateTicketStatus(config, ticket);

    case 'assign_technician':
      return await executeAssignTechnician(config, ticket, workflow);

    case 'create_announcement':
      return await executeCreateAnnouncement(config, ticket);

    default:
      throw new Error(`Unknown action type: ${type}`);
  }
}

/**
 * Execute send_notification action
 * @param {Object} config - Action config
 * @param {Object} ticket - Ticket data
 */
async function executeSendNotification(config, ticket) {
  // TODO: Implement notification service
  logger.info(`Would send notification to ${config.recipientRole}`, {
    message: config.messageTemplate,
    ticket: ticket.id
  });
  
  return { sent: true, recipient: config.recipientRole };
}

/**
 * Execute update_ticket_status action
 * @param {Object} config - Action config
 * @param {Object} ticket - Ticket data
 */
async function executeUpdateTicketStatus(config, ticket) {
  const newStatus = config.newStatus;
  
  if (!newStatus) {
    throw new Error('newStatus is required');
  }

  // Update ticket status
  await ticketModel.updateTicketStatus(ticket.id, newStatus, 'workflow-system');
  
  logger.info(`Updated ticket ${ticket.id} status to ${newStatus}`);
  
  return { ticketId: ticket.id, newStatus };
}

/**
 * Execute assign_technician action
 * @param {Object} config - Action config
 * @param {Object} ticket - Ticket data
 * @param {Object} workflow - Workflow rule
 */
async function executeAssignTechnician(config, ticket, workflow) {
  const { assignmentStrategy, technicianId } = config;

  let selectedTechnicianId = null;

  if (assignmentStrategy === 'specific' && technicianId) {
    // Assign to specific technician
    selectedTechnicianId = technicianId;
  } else if (assignmentStrategy === 'least_loaded') {
    // Find technician with least active tickets
    selectedTechnicianId = await findLeastLoadedTechnician();
  } else if (assignmentStrategy === 'round_robin') {
    // Round-robin assignment
    selectedTechnicianId = await findNextRoundRobinTechnician();
  }

  if (!selectedTechnicianId) {
    throw new Error('No technician found for assignment');
  }

  // Get old assignee (if any) for history
  const oldAssigneeId = ticket.assignee_id || null;

  // Update ticket with assignee
  await ticketModel.updateTicket(ticket.id, {
    assignee_id: selectedTechnicianId
  });

  logger.info(`Assigned ticket ${ticket.id} to technician ${selectedTechnicianId}`);

  // Record assignment change in ticket history
  try {
    logger.info(`Recording assignment history for ticket ${ticket.id}`);
    
    // Use the assigned technician as the user making the change
    // This represents the workflow acting on behalf of the technician
    await ticketHistoryModel.recordAssignmentChange(
      ticket.id,
      selectedTechnicianId,
      oldAssigneeId,
      selectedTechnicianId
    );

    logger.info(`Standard assignment recorded for ticket ${ticket.id}`);

    // Also add a custom history entry to indicate this was done by workflow
    const technician = await userModel.getUserById(selectedTechnicianId);
    const technicianName = `${technician.first_name} ${technician.last_name}`;
    
    logger.info(`Creating workflow_assignment history entry for ticket ${ticket.id}`);
    
    await ticketHistoryModel.createTicketHistory({
      ticketId: ticket.id,
      userId: selectedTechnicianId,
      action: 'workflow_assignment',
      oldValue: null,
      newValue: `Automatski dodijeljen ${technicianName} - workflow: ${workflow.name}`
    });

    logger.info(`Successfully recorded workflow assignment in history for ticket ${ticket.id}`);
  } catch (historyError) {
    // Log but don't fail the assignment if history recording fails
    logger.error(`Failed to record assignment history for ticket ${ticket.id}:`, historyError);
    logger.error('History error stack:', historyError.stack);
  }

  return { ticketId: ticket.id, technicianId: selectedTechnicianId };
}

/**
 * Execute create_announcement action
 * @param {Object} config - Action config
 * @param {Object} ticket - Ticket data
 */
async function executeCreateAnnouncement(config, ticket) {
  const { announcementTitle, announcementContent, categoryId, autoPublish } = config;

  if (!announcementTitle || !announcementContent) {
    throw new Error('announcementTitle and announcementContent are required');
  }

  // Find first admin user to be the author of the announcement
  const admins = await userModel.getUsers({ role: 'Administrator', limit: 1 });
  if (!admins.users || admins.users.length === 0) {
    throw new Error('No administrator user found to create announcement');
  }
  
  const authorId = admins.users[0].id;

  // Create announcement with title and content from workflow config (not from ticket)
  const announcement = await announcementModel.createAnnouncement({
    title: announcementTitle,
    content: announcementContent,
    authorId: authorId,
    categoryId: categoryId || null
  });

  // Auto-publish if requested
  if (autoPublish) {
    await announcementModel.publishAnnouncement(announcement.id);
  }

  logger.info(`Created announcement ${announcement.id} from ticket ${ticket.id}${autoPublish ? ' (auto-published)' : ''}`);

  return { announcementId: announcement.id, ticketId: ticket.id, autoPublished: autoPublish };
}

/**
 * Find technician with least active tickets
 * @returns {Promise<string|null>} Technician ID
 */
async function findLeastLoadedTechnician() {
  try {
    // Get all technicians
    const technicians = await userModel.getUsers({ role: 'Tehničar', limit: 100 });

    if (technicians.users.length === 0) {
      return null;
    }

    // Count active tickets for each technician
    const technicianLoads = await Promise.all(
      technicians.users.map(async (tech) => {
        const activeTickets = await ticketModel.getTickets({
          assigneeId: tech.id,
          limit: 1000
        });
        
        // Count non-closed tickets
        const activeCount = activeTickets.tickets.filter(
          t => t.status !== 'Zatvorena' && t.status !== 'Riješena'
        ).length;

        return { id: tech.id, load: activeCount };
      })
    );

    // Find technician with minimum load
    const leastLoaded = technicianLoads.reduce((min, curr) =>
      curr.load < min.load ? curr : min
    );

    return leastLoaded.id;
  } catch (error) {
    logger.error('Error finding least loaded technician:', error);
    return null;
  }
}

/**
 * Find next technician for round-robin assignment
 * @returns {Promise<string|null>} Technician ID
 */
async function findNextRoundRobinTechnician() {
  try {
    // Get all technicians
    const technicians = await userModel.getUsers({ role: 'Tehničar', limit: 100 });

    if (technicians.users.length === 0) {
      return null;
    }

    // Get last assigned ticket
    const recentTickets = await ticketModel.getTickets({ limit: 1 });
    
    if (recentTickets.tickets.length === 0 || !recentTickets.tickets[0].assignee_id) {
      // No previous assignments, return first technician
      return technicians.users[0].id;
    }

    const lastAssigneeId = recentTickets.tickets[0].assignee_id;
    const lastIndex = technicians.users.findIndex(t => t.id === lastAssigneeId);

    // Get next technician (wrap around if at end)
    const nextIndex = (lastIndex + 1) % technicians.users.length;
    return technicians.users[nextIndex].id;
  } catch (error) {
    logger.error('Error finding round-robin technician:', error);
    return null;
  }
}

/**
 * Log workflow execution to database
 * @param {string} workflowId - Workflow ID
 * @param {string} status - Execution status
 * @param {string|null} errorMessage - Error message if failed
 */
async function logWorkflowExecution(workflowId, status, errorMessage) {
  try {
    await workflowModel.createWorkflowExecution({
      workflowId,
      status,
      errorMessage
    });
  } catch (error) {
    logger.error('Failed to log workflow execution:', error);
  }
}

export default {
  executeTicketCreatedWorkflows
};
