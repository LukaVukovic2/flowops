/**
 * Tickets Controller
 * Handles HTTP requests for ticket management
 * Requirements: 2.2, 2.3, 2.4, 2.5, 2.8, 2.10, 17.1, 20.3, 20.4, 20.8
 */

import * as ticketModel from '../models/ticket.model.js';
import * as ticketHistoryModel from '../models/ticketHistory.model.js';
import * as ticketCommentsModel from '../models/ticketComments.model.js';
import * as workflowExecutor from '../services/workflowExecutor.js';
import logger from '../utils/logger.js';
import { 
  NotFoundError, 
  AuthorizationError, 
  ValidationError,
  DatabaseError
} from '../utils/errors.js';
import { asyncHandler } from '../middleware/errorHandler.js';

/**
 * Transform ticket object from snake_case to camelCase
 * @param {Object} ticket - Ticket from database
 * @returns {Object} Transformed ticket
 */
function transformTicket(ticket) {
  if (!ticket) return null;
  
  return {
    id: ticket.id,
    title: ticket.title,
    description: ticket.description,
    status: ticket.status,
    priority: ticket.priority,
    creatorId: ticket.creator_id,
    assigneeId: ticket.assignee_id,
    assetId: ticket.asset_id,
    attachmentUrl: ticket.attachment_url,
    createdAt: ticket.created_at,
    updatedAt: ticket.updated_at,
    resolvedAt: ticket.resolved_at,
    closedAt: ticket.closed_at,
    creator: ticket.creator ? {
      id: ticket.creator.id,
      email: ticket.creator.email,
      firstName: ticket.creator.first_name,
      lastName: ticket.creator.last_name,
      role: ticket.creator.role
    } : null,
    assignee: ticket.assignee ? {
      id: ticket.assignee.id,
      email: ticket.assignee.email,
      firstName: ticket.assignee.first_name,
      lastName: ticket.assignee.last_name,
      role: ticket.assignee.role
    } : null
  };
}

/**
 * GET /api/v1/tickets
 * Get tickets with filtering and pagination
 * Requirements: 2.3, 2.4, 2.5, 17.1, 20.8
 */
export const getTickets = asyncHandler(async (req, res) => {
  const { status, statuses, excludeStatuses, assigneeId, creatorId, fromDate, toDate, page, limit } = req.query;
  const user = req.user;

  // Build filters based on user role
  const filters = {
    status,
    statuses: statuses ? (Array.isArray(statuses) ? statuses : [statuses]) : undefined,
    excludeStatuses: excludeStatuses ? (Array.isArray(excludeStatuses) ? excludeStatuses : [excludeStatuses]) : undefined,
    assigneeId,
    creatorId,
    fromDate,
    toDate,
    page: parseInt(page) || 1,
    limit: parseInt(limit) || 20,
  };

  // Registrirani_Korisnik can only see their own tickets
  if (user.role === 'Registrirani_Korisnik') {
    filters.creatorId = user.userId;
  }

  // Tehničar can see assigned tickets (unless filtering by creator)
  if (user.role === 'Tehničar' && !creatorId) {
    // If no creator filter specified, show assigned tickets
    if (!assigneeId) {
      filters.assigneeId = user.userId;
    }
  }

  // Administrator can see all tickets (no additional filtering)

  const result = await ticketModel.getTickets(filters);
  
  // Transform all tickets to camelCase
  const transformedResult = {
    ...result,
    tickets: result.tickets.map(transformTicket)
  };
  
  logger.info(`Fetched ${result.tickets?.length || 0} tickets for user ${user.userId}`);
  res.json(transformedResult);
});

/**
 * POST /api/v1/tickets
 * Create a new ticket
 * Requirement: 2.2 - Auto-assign status "Nova", 20.4 - Database transaction handling
 */
export const createTicket = asyncHandler(async (req, res) => {
  logger.info('=== CREATE TICKET ENDPOINT HIT ===');
  logger.info('Request body:', req.body);
  logger.info('User:', req.user);

  const { title, description, priority, assetId, attachmentUrl } = req.body;
  const user = req.user;

  // Validate required fields
  if (!title || !description) {
    throw new ValidationError('Naslov i opis su obavezni', {
      fields: [
        !title && { field: 'title', message: 'Naslov je obavezan' },
        !description && { field: 'description', message: 'Opis je obavezan' }
      ].filter(Boolean)
    });
  }

  const ticketData = {
    title,
    description,
    priority,
    creatorId: user.userId,
    assetId,
    attachmentUrl,
  };

  try {
    let ticket = await ticketModel.createTicket(ticketData);

    // Log ticket creation in history
    await ticketHistoryModel.createTicketHistory({
      ticketId: ticket.id,
      userId: user.userId,
      action: 'created',
      newValue: JSON.stringify({ title, description, status: 'Novo', priority }),
    });

    logger.info(`Ticket created: ${ticket.id} by user ${user.userId}`);

    // Execute workflow rules synchronously
    // This ensures workflows complete before returning response
    try {
      await workflowExecutor.executeTicketCreatedWorkflows(ticket);
      
      // Fetch updated ticket to get any changes made by workflows
      ticket = await ticketModel.getTicketById(ticket.id);
    } catch (workflowError) {
      logger.error('Workflow execution failed:', workflowError);
      // Continue even if workflow fails - ticket is still created
    }

    res.status(201).json(transformTicket(ticket));
  } catch (error) {
    // If history logging fails, we still have the ticket created
    // Log the error but don't fail the request
    if (error.message?.includes('history')) {
      logger.error(`Failed to create ticket history for ticket, but ticket was created:`, error);
    }
    // Re-throw to be caught by asyncHandler
    throw error;
  }
});

/**
 * GET /api/v1/tickets/:id
 * Get a single ticket by ID
 * Requirements: 2.3, 2.4, 2.5, 20.7 - Authorization check
 */
export const getTicketById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const user = req.user;

  const ticket = await ticketModel.getTicketById(id);

  if (!ticket) {
    throw new NotFoundError('Tiket');
  }

  // Authorization check based on role
  // Registrirani_Korisnik can only view their own tickets
  if (user.role === 'Registrirani_Korisnik' && ticket.creator_id !== user.userId) {
    throw new AuthorizationError('Nemate ovlasti za pristup ovom tiketu');
  }

  // Tehničar can view assigned tickets
  if (
    user.role === 'Tehničar' &&
    ticket.creator_id !== user.userId &&
    ticket.assignee_id !== user.userId
  ) {
    throw new AuthorizationError('Nemate ovlasti za pristup ovom tiketu');
  }

  // Administrator can view all tickets (no check needed)

  res.json(transformTicket(ticket));
});

/**
 * PUT /api/v1/tickets/:id
 * Update a ticket
 * Requirement: 2.10, 20.4, 20.7 - Ownership validation and transaction handling
 */
export const updateTicket = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { title, description, priority, assigneeId, assetId } = req.body;
  const user = req.user;

  // Fetch existing ticket
  const existingTicket = await ticketModel.getTicketById(id);

  if (!existingTicket) {
    throw new NotFoundError('Tiket');
  }

  // Ownership validation
  // Registrirani_Korisnik can only update their own tickets
  if (user.role === 'Registrirani_Korisnik' && existingTicket.creator_id !== user.userId) {
    throw new AuthorizationError('Možete uređivati samo vlastite tikete');
  }

  // Tehničar can update assigned tickets or their own
  if (
    user.role === 'Tehničar' &&
    existingTicket.creator_id !== user.userId &&
    existingTicket.assignee_id !== user.userId
  ) {
    throw new AuthorizationError('Možete uređivati samo vlastite tikete ili tikete dodijeljene vama');
  }

  // Administrator can update all tickets (no check needed)

  // Prepare update data
  const updates = {};
  if (title !== undefined) updates.title = title;
  if (description !== undefined) updates.description = description;
  if (priority !== undefined) updates.priority = priority;
  if (assigneeId !== undefined) updates.assignee_id = assigneeId;
  if (assetId !== undefined) updates.asset_id = assetId;

  const updatedTicket = await ticketModel.updateTicket(id, updates);

  // Log changes in history
  const changes = [];
  if (title !== undefined && title !== existingTicket.title) {
    changes.push({ field: 'title', oldValue: existingTicket.title, newValue: title });
  }
  if (description !== undefined && description !== existingTicket.description) {
    changes.push({
      field: 'description',
      oldValue: existingTicket.description,
      newValue: description,
    });
  }
  if (priority !== undefined && priority !== existingTicket.priority) {
    changes.push({ field: 'priority', oldValue: existingTicket.priority, newValue: priority });
  }

  // Handle assignee change separately to show names instead of IDs
  if (assigneeId !== undefined && assigneeId !== existingTicket.assignee_id) {
    await ticketHistoryModel.recordAssignmentChange(
      id,
      user.userId,
      existingTicket.assignee_id,
      assigneeId
    );
  }

  // Handle asset change separately to show asset names instead of IDs
  if (assetId !== undefined && assetId !== existingTicket.asset_id) {
    await ticketHistoryModel.recordAssetChange(
      id,
      user.userId,
      existingTicket.asset_id,
      assetId
    );
  }

  // Record each change in history
  for (const change of changes) {
    await ticketHistoryModel.createTicketHistory({
      ticketId: id,
      userId: user.userId,
      action: `updated_${change.field}`,
      oldValue: String(change.oldValue || ''),
      newValue: String(change.newValue || ''),
    });
  }

  logger.info(`Ticket updated: ${id} by user ${user.userId}`);

  // Fetch the updated ticket with all joins to return complete data
  const fullTicket = await ticketModel.getTicketById(id);
  res.json(transformTicket(fullTicket));
});

/**
 * PATCH /api/v1/tickets/:id/status
 * Change ticket status
 * Requirement: 2.8, 20.7 - Ticket status changes with validation
 */
export const updateTicketStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  const user = req.user;

  // Fetch existing ticket
  const existingTicket = await ticketModel.getTicketById(id);

  if (!existingTicket) {
    throw new NotFoundError('Tiket');
  }

  // Status changes typically require Tehničar or Administrator role
  if (user.role === 'Registrirani_Korisnik') {
    throw new AuthorizationError('Nemate ovlasti za promjenu statusa tiketa');
  }

  // For Tehničar, they can only change status of assigned tickets
  if (
    user.role === 'Tehničar' &&
    existingTicket.assignee_id !== user.userId &&
    existingTicket.creator_id !== user.userId
  ) {
    throw new AuthorizationError('Možete mijenjati status samo tiketa dodijeljenih vama');
  }

  // Validate status value
  const validStatuses = ['Novo', 'U radu', 'Na čekanju', 'Riješeno', 'Zatvoreno'];
  if (!validStatuses.includes(status)) {
    throw new ValidationError('Nevažeći status', {
      field: 'status',
      message: `Status mora biti jedan od: ${validStatuses.join(', ')}`
    });
  }

  // Store old status in res.locals for audit middleware
  res.locals.oldStatus = existingTicket.status;

  const updatedTicket = await ticketModel.updateTicketStatus(id, status, user.userId);

  // Log status change in history
  await ticketHistoryModel.createTicketHistory({
    ticketId: id,
    userId: user.userId,
    action: 'status_changed',
    oldValue: existingTicket.status,
    newValue: status,
  });

  logger.info(`Ticket status changed: ${id} from ${existingTicket.status} to ${status}`);

  res.json(transformTicket(updatedTicket));
});

/**
 * GET /api/v1/tickets/:id/history
 * Get ticket change history
 * Requirements: 2.6, 20.7
 */
export const getTicketHistory = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const user = req.user;

  // Check if ticket exists and user has access
  const ticket = await ticketModel.getTicketById(id);

  if (!ticket) {
    throw new NotFoundError('Tiket');
  }

  // Authorization check
  if (user.role === 'Registrirani_Korisnik' && ticket.creator_id !== user.userId) {
    throw new AuthorizationError('Nemate ovlasti za pristup povijesti ovog tiketa');
  }

  if (
    user.role === 'Tehničar' &&
    ticket.creator_id !== user.userId &&
    ticket.assignee_id !== user.userId
  ) {
    throw new AuthorizationError('Nemate ovlasti za pristup povijesti ovog tiketa');
  }

  const history = await ticketHistoryModel.getTicketHistory(id);

  res.json({ history });
});

/**
 * GET /api/v1/tickets/:id/comments
 * Get ticket comments
 * Requirements: 2.7, 20.7
 */
export const getTicketComments = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { page = 1, limit = 50 } = req.query;
  const user = req.user;

  // Check if ticket exists and user has access
  const ticket = await ticketModel.getTicketById(id);

  if (!ticket) {
    throw new NotFoundError('Tiket');
  }

  // Authorization check
  if (user.role === 'Registrirani_Korisnik' && ticket.creator_id !== user.userId) {
    throw new AuthorizationError('Nemate ovlasti za pristup komentarima ovog tiketa');
  }

  if (
    user.role === 'Tehničar' &&
    ticket.creator_id !== user.userId &&
    ticket.assignee_id !== user.userId
  ) {
    throw new AuthorizationError('Nemate ovlasti za pristup komentarima ovog tiketa');
  }

  const result = await ticketCommentsModel.getCommentsByTicketId(id, {
    page: parseInt(page),
    limit: parseInt(limit),
  });

  res.json(result);
});

/**
 * POST /api/v1/tickets/:id/comments
 * Add a comment to a ticket
 * Requirements: 2.7, 20.7
 */
export const createTicketComment = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { content } = req.body;
  const user = req.user;

  // Validate required fields
  if (!content || content.trim().length === 0) {
    throw new ValidationError('Sadržaj komentara je obavezan');
  }

  // Check if ticket exists and user has access
  const ticket = await ticketModel.getTicketById(id);

  if (!ticket) {
    throw new NotFoundError('Tiket');
  }

  // Authorization check - Creator, Assignee, Tehničar, or Administrator can comment
  if (user.role === 'Registrirani_Korisnik' && ticket.creator_id !== user.userId) {
    throw new AuthorizationError('Nemate ovlasti za komentiranje na ovaj tiket');
  }

  if (
    user.role === 'Tehničar' &&
    ticket.creator_id !== user.userId &&
    ticket.assignee_id !== user.userId
  ) {
    throw new AuthorizationError('Nemate ovlasti za komentiranje na ovaj tiket');
  }

  const comment = await ticketCommentsModel.createComment({
    ticketId: id,
    authorId: user.userId,
    content,
  });

  logger.info(`Comment added to ticket ${id} by user ${user.userId}`);

  res.status(201).json(comment);
});

/**
 * DELETE /api/v1/tickets/:id
 * Delete a ticket
 * Requirements: 2.10, 20.7 - Only Administrator can delete tickets
 */
export const deleteTicket = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const user = req.user;

  // Fetch existing ticket
  const existingTicket = await ticketModel.getTicketById(id);

  if (!existingTicket) {
    throw new NotFoundError('Tiket');
  }

  // Only Administrator can delete tickets
  if (user.role !== 'Administrator') {
    throw new AuthorizationError('Samo administratori mogu brisati tikete');
  }

  await ticketModel.deleteTicket(id);

  logger.info(`Ticket deleted: ${id} by user ${user.userId}`);

  res.status(204).send();
});
