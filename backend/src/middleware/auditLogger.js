/**
 * Audit Logger Middleware
 * Captures user actions for security and compliance auditing
 * Requirements: 16.1, 16.2, 16.3, 16.4, 16.5, 16.6
 * 
 * Logs:
 * - Authentication attempts (16.3)
 * - Role changes (16.4)
 * - Ticket status changes (16.5)
 * - Workflow executions (16.6)
 * 
 * Stores: timestamp, user identity, action type, affected resource, result (16.2)
 */

import { logAction } from '../services/audit.service.js';
import logger from '../utils/logger.js';

/**
 * Extract IP address from request
 * Handles proxied requests by checking X-Forwarded-For header
 * 
 * @param {Object} req - Express request object
 * @returns {string} IP address
 */
function getIpAddress(req) {
  // Check for proxy headers first
  const forwardedFor = req.headers['x-forwarded-for'];
  if (forwardedFor) {
    // X-Forwarded-For can contain multiple IPs, take the first one
    return forwardedFor.split(',')[0].trim();
  }
  
  // Fall back to connection remote address
  return req.ip || req.connection?.remoteAddress || 'unknown';
}

/**
 * Extract user agent from request
 * 
 * @param {Object} req - Express request object
 * @returns {string} User agent string
 */
function getUserAgent(req) {
  return req.headers['user-agent'] || 'unknown';
}

/**
 * Generic audit logging middleware
 * Captures request/response details and logs them after the response is sent
 * 
 * This middleware intercepts the response to capture the status and any result data,
 * then logs the action asynchronously without blocking the response.
 * 
 * @param {Object} options - Configuration options
 * @param {string} options.actionType - Type of action being performed
 * @param {string} options.resourceType - Type of resource being affected
 * @param {Function} options.getResourceId - Function to extract resource ID from req/res
 * @param {Function} options.getDetails - Function to extract additional details
 * @param {boolean} options.logOnSuccess - Only log if response is successful (2xx status)
 * @returns {Function} Express middleware function
 */
export function auditLog(options = {}) {
  const {
    actionType,
    resourceType = null,
    getResourceId = null,
    getDetails = null,
    logOnSuccess = false
  } = options;

  return (req, res, next) => {
    // Store original res.json method
    const originalJson = res.json.bind(res);
    
    // Override res.json to capture response data
    res.json = function(body) {
      // Restore original method
      res.json = originalJson;
      
      // Send response immediately
      const result = res.json(body);
      
      // Log action asynchronously after response is sent
      // This ensures audit logging doesn't delay the response
      setImmediate(async () => {
        try {
          // Check if we should log based on success criteria
          if (logOnSuccess && (res.statusCode < 200 || res.statusCode >= 300)) {
            return; // Skip logging for non-successful responses
          }
          
          // Extract user info (may be null for unauthenticated requests)
          const userId = req.user?.userId || null;
          
          // Extract resource ID if getter function provided
          let resourceId = null;
          if (typeof getResourceId === 'function') {
            resourceId = getResourceId(req, res, body);
          }
          
          // Extract additional details if getter function provided
          let details = null;
          if (typeof getDetails === 'function') {
            details = getDetails(req, res, body);
          }
          
          // Get request metadata
          const ipAddress = getIpAddress(req);
          const userAgent = getUserAgent(req);
          
          // Log the action
          await logAction({
            userId,
            actionType,
            resourceType,
            resourceId,
            details: {
              ...details,
              statusCode: res.statusCode,
              method: req.method,
              path: req.path,
              success: res.statusCode >= 200 && res.statusCode < 300
            },
            ipAddress,
            userAgent
          });
        } catch (error) {
          // Audit logging errors should not affect the application
          logger.error('Error in audit logging:', error);
        }
      });
      
      return result;
    };
    
    next();
  };
}

/**
 * Middleware to log authentication attempts
 * Requirement 16.3: Log authentication attempts
 * 
 * Should be applied to login endpoint
 */
export function auditAuthAttempt() {
  return auditLog({
    actionType: 'auth.login_attempt',
    resourceType: 'user',
    getResourceId: (req, res, body) => body?.user?.id || null,
    getDetails: (req, res, body) => ({
      email: req.body?.email || 'unknown',
      success: res.statusCode === 200
    })
  });
}

/**
 * Middleware to log user registration
 * 
 * Should be applied to registration endpoint
 */
export function auditUserRegistration() {
  return auditLog({
    actionType: 'auth.user_registered',
    resourceType: 'user',
    getResourceId: (req, res, body) => body?.user?.id || null,
    getDetails: (req, res, body) => ({
      email: req.body?.email || 'unknown'
    }),
    logOnSuccess: true // Only log successful registrations
  });
}

/**
 * Middleware to log role changes
 * Requirement 16.4: Log role changes
 * 
 * Should be applied to role update endpoints
 */
export function auditRoleChange() {
  return auditLog({
    actionType: 'user.role_changed',
    resourceType: 'user',
    getResourceId: (req, res, body) => req.params.userId || req.params.id,
    getDetails: (req, res, body) => ({
      targetUserId: req.params.userId || req.params.id,
      newRole: req.body?.role,
      oldRole: res.locals?.oldRole // Controllers should set this
    }),
    logOnSuccess: true
  });
}

/**
 * Middleware to log ticket creation
 * 
 * Should be applied to ticket creation endpoint
 */
export function auditTicketCreation() {
  return auditLog({
    actionType: 'ticket.created',
    resourceType: 'ticket',
    getResourceId: (req, res, body) => body?.id || body?.ticket?.id,
    getDetails: (req, res, body) => ({
      title: req.body?.title,
      priority: req.body?.priority,
      status: 'Nova' // New tickets always start with Nova status
    }),
    logOnSuccess: true
  });
}

/**
 * Middleware to log ticket status changes
 * Requirement 16.5: Log ticket status changes
 * 
 * Should be applied to ticket status update endpoints
 */
export function auditTicketStatusChange() {
  return auditLog({
    actionType: 'ticket.status_changed',
    resourceType: 'ticket',
    getResourceId: (req, res, body) => req.params.ticketId || req.params.id,
    getDetails: (req, res, body) => ({
      ticketId: req.params.ticketId || req.params.id,
      newStatus: req.body?.status,
      oldStatus: res.locals?.oldStatus // Controllers should set this
    }),
    logOnSuccess: true
  });
}

/**
 * Middleware to log ticket updates
 * 
 * Should be applied to ticket update endpoints
 */
export function auditTicketUpdate() {
  return auditLog({
    actionType: 'ticket.updated',
    resourceType: 'ticket',
    getResourceId: (req, res, body) => req.params.ticketId || req.params.id,
    getDetails: (req, res, body) => ({
      ticketId: req.params.ticketId || req.params.id,
      updatedFields: Object.keys(req.body)
    }),
    logOnSuccess: true
  });
}

/**
 * Middleware to log ticket assignment
 * 
 * Should be applied to ticket assignment endpoints
 */
export function auditTicketAssignment() {
  return auditLog({
    actionType: 'ticket.assigned',
    resourceType: 'ticket',
    getResourceId: (req, res, body) => req.params.ticketId || req.params.id,
    getDetails: (req, res, body) => ({
      ticketId: req.params.ticketId || req.params.id,
      assigneeId: req.body?.assigneeId,
      previousAssigneeId: res.locals?.previousAssigneeId // Controllers should set this
    }),
    logOnSuccess: true
  });
}

/**
 * Middleware to log workflow rule creation
 * 
 * Should be applied to workflow creation endpoint
 */
export function auditWorkflowCreation() {
  return auditLog({
    actionType: 'workflow.created',
    resourceType: 'workflow_rule',
    getResourceId: (req, res, body) => body?.id || body?.workflow?.id,
    getDetails: (req, res, body) => ({
      workflowName: req.body?.name,
      triggerType: req.body?.triggerType,
      isEnabled: req.body?.isEnabled !== false
    }),
    logOnSuccess: true
  });
}

/**
 * Middleware to log workflow rule updates
 * 
 * Should be applied to workflow update endpoints
 */
export function auditWorkflowUpdate() {
  return auditLog({
    actionType: 'workflow.updated',
    resourceType: 'workflow_rule',
    getResourceId: (req, res, body) => req.params.workflowId || req.params.id,
    getDetails: (req, res, body) => ({
      workflowId: req.params.workflowId || req.params.id,
      updatedFields: Object.keys(req.body)
    }),
    logOnSuccess: true
  });
}

/**
 * Middleware to log workflow rule toggle (enable/disable)
 * 
 * Should be applied to workflow toggle endpoint
 */
export function auditWorkflowToggle() {
  return auditLog({
    actionType: 'workflow.toggled',
    resourceType: 'workflow_rule',
    getResourceId: (req, res, body) => req.params.workflowId || req.params.id,
    getDetails: (req, res, body) => ({
      workflowId: req.params.workflowId || req.params.id,
      isEnabled: body?.isEnabled || body?.workflow?.isEnabled
    }),
    logOnSuccess: true
  });
}

/**
 * Middleware to log workflow rule deletion
 * 
 * Should be applied to workflow deletion endpoint
 */
export function auditWorkflowDeletion() {
  return auditLog({
    actionType: 'workflow.deleted',
    resourceType: 'workflow_rule',
    getResourceId: (req, res, body) => req.params.workflowId || req.params.id,
    getDetails: (req, res, body) => ({
      workflowId: req.params.workflowId || req.params.id
    }),
    logOnSuccess: true
  });
}

/**
 * Middleware to log user account deactivation
 * 
 * Should be applied to user deactivation endpoint
 */
export function auditUserDeactivation() {
  return auditLog({
    actionType: 'user.deactivated',
    resourceType: 'user',
    getResourceId: (req, res, body) => req.params.userId || req.params.id,
    getDetails: (req, res, body) => ({
      targetUserId: req.params.userId || req.params.id
    }),
    logOnSuccess: true
  });
}

/**
 * Middleware to log user account activation
 * 
 * Should be applied to user activation endpoint
 */
export function auditUserActivation() {
  return auditLog({
    actionType: 'user.activated',
    resourceType: 'user',
    getResourceId: (req, res, body) => req.params.userId || req.params.id,
    getDetails: (req, res, body) => ({
      targetUserId: req.params.userId || req.params.id
    }),
    logOnSuccess: true
  });
}

/**
 * Middleware to log password resets by administrators
 * 
 * Should be applied to admin password reset endpoint
 */
export function auditPasswordReset() {
  return auditLog({
    actionType: 'user.password_reset',
    resourceType: 'user',
    getResourceId: (req, res, body) => req.params.userId || req.params.id,
    getDetails: (req, res, body) => ({
      targetUserId: req.params.userId || req.params.id,
      resetBy: 'administrator'
    }),
    logOnSuccess: true
  });
}

/**
 * Middleware to log announcement creation
 * 
 * Should be applied to announcement creation endpoint
 */
export function auditAnnouncementCreation() {
  return auditLog({
    actionType: 'announcement.created',
    resourceType: 'announcement',
    getResourceId: (req, res, body) => body?.id || body?.announcement?.id,
    getDetails: (req, res, body) => ({
      title: req.body?.title,
      categoryId: req.body?.categoryId
    }),
    logOnSuccess: true
  });
}

/**
 * Middleware to log announcement publishing
 * 
 * Should be applied to announcement publish endpoint
 */
export function auditAnnouncementPublish() {
  return auditLog({
    actionType: 'announcement.published',
    resourceType: 'announcement',
    getResourceId: (req, res, body) => req.params.announcementId || req.params.id,
    getDetails: (req, res, body) => ({
      announcementId: req.params.announcementId || req.params.id
    }),
    logOnSuccess: true
  });
}

/**
 * Middleware to log asset creation
 * 
 * Should be applied to asset creation endpoint
 */
export function auditAssetCreation() {
  return auditLog({
    actionType: 'asset.created',
    resourceType: 'asset',
    getResourceId: (req, res, body) => body?.id || body?.asset?.id,
    getDetails: (req, res, body) => ({
      name: req.body?.name,
      type: req.body?.type,
      status: req.body?.status
    }),
    logOnSuccess: true
  });
}

/**
 * Middleware to log asset updates
 * 
 * Should be applied to asset update endpoints
 */
export function auditAssetUpdate() {
  return auditLog({
    actionType: 'asset.updated',
    resourceType: 'asset',
    getResourceId: (req, res, body) => req.params.assetId || req.params.id,
    getDetails: (req, res, body) => ({
      assetId: req.params.assetId || req.params.id,
      updatedFields: Object.keys(req.body)
    }),
    logOnSuccess: true
  });
}

/**
 * Middleware to log asset deletion
 * 
 * Should be applied to asset deletion endpoint
 */
export function auditAssetDeletion() {
  return auditLog({
    actionType: 'asset.deleted',
    resourceType: 'asset',
    getResourceId: (req, res, body) => req.params.assetId || req.params.id,
    getDetails: (req, res, body) => ({
      assetId: req.params.assetId || req.params.id
    }),
    logOnSuccess: true
  });
}
