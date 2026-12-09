/**
 * Ticket Routes
 * API endpoints for ticket management
 * Requirements: 2.2, 2.3, 2.4, 2.5, 2.8, 2.10, 17.1
 */

import express from 'express';
import { body, param, query } from 'express-validator';
import { authMiddleware, requireRole } from '../middleware/auth.js';
import { validate } from '../middleware/validation.js';
import { 
  auditTicketCreation, 
  auditTicketStatusChange, 
  auditTicketUpdate 
} from '../middleware/auditLogger.js';
import * as ticketsController from '../controllers/tickets.controller.js';

const router = express.Router();

/**
 * GET /api/v1/tickets
 * Get tickets with filtering and pagination
 * Access: Registrirani_Korisnik (own tickets), Tehničar (assigned), Administrator (all)
 */
router.get(
  '/',
  authMiddleware,
  requireRole('Registrirani_Korisnik', 'Tehničar', 'Administrator'),
  [
    query('status').optional().isIn(['Novo', 'U radu', 'Na čekanju', 'Riješeno', 'Zatvoreno']),
    query('statuses').optional().custom((value, { req }) => {
      // Handle array of statuses
      const statuses = Array.isArray(req.query.statuses) ? req.query.statuses : [req.query.statuses];
      const validStatuses = ['Novo', 'U radu', 'Na čekanju', 'Riješeno', 'Zatvoreno'];
      return statuses.every(s => validStatuses.includes(s));
    }),
    query('excludeStatuses').optional().custom((value, { req }) => {
      // Handle array of statuses to exclude
      const statuses = Array.isArray(req.query.excludeStatuses) ? req.query.excludeStatuses : [req.query.excludeStatuses];
      const validStatuses = ['Novo', 'U radu', 'Na čekanju', 'Riješeno', 'Zatvoreno'];
      return statuses.every(s => validStatuses.includes(s));
    }),
    query('assigneeId').optional().custom((value) => {
      // Allow 'unassigned' or 'null' string for filtering unassigned tickets
      if (value === 'unassigned' || value === 'null') return true;
      // Otherwise, must be valid UUID (any version)
      const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
      if (!uuidRegex.test(value)) {
        throw new Error('Nevažeći ID tehničara');
      }
      return true;
    }),
    query('creatorId').optional().isUUID(),
    query('fromDate').optional().isISO8601(),
    query('toDate').optional().isISO8601(),
    query('page').optional().isInt({ min: 1 }),
    query('limit').optional().isInt({ min: 1, max: 100 }),
  ],
  validate,
  ticketsController.getTickets
);

/**
 * POST /api/v1/tickets
 * Create a new ticket
 * Access: Registrirani_Korisnik, Tehničar, Administrator
 */
router.post(
  '/',
  authMiddleware,
  requireRole('Registrirani_Korisnik', 'Tehničar', 'Administrator'),
  [
    body('title').trim().notEmpty().withMessage('Naslov je obavezan').isLength({ max: 255 }),
    body('description').trim().notEmpty().withMessage('Opis je obavezan'),
    body('priority')
      .optional()
      .isIn(['Niski', 'Srednji', 'Visoki', 'Hitni'])
      .withMessage('Nevažeći prioritet'),
    body('assetId')
      .optional()
      .custom((value) => {
        if (value === null || value === '') return true;
        // Basic UUID v4 format check
        const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
        if (!uuidRegex.test(value)) {
          throw new Error('Nevažeći ID imovine');
        }
        return true;
      }),
    body('attachmentUrl')
      .optional()
      .custom((value) => {
        if (value === null || value === '') return true;
        // Basic URL validation
        try {
          new URL(value);
          return true;
        } catch {
          throw new Error('Nevažeći URL priloga');
        }
      }),
  ],
  validate,
  auditTicketCreation(),
  ticketsController.createTicket
);

/**
 * GET /api/v1/tickets/:id
 * Get a single ticket by ID
 * Access: Creator, Assignee, Tehničar, Administrator
 */
router.get(
  '/:id',
  authMiddleware,
  requireRole('Registrirani_Korisnik', 'Tehničar', 'Administrator'),
  [param('id').isUUID().withMessage('Nevažeći ID tiketa')],
  validate,
  ticketsController.getTicketById
);

/**
 * PUT /api/v1/tickets/:id
 * Update a ticket
 * Access: Creator (own), Tehničar (assigned), Administrator (all)
 */
router.put(
  '/:id',
  authMiddleware,
  requireRole('Registrirani_Korisnik', 'Tehničar', 'Administrator'),
  [
    param('id').isUUID().withMessage('Nevažeći ID tiketa'),
    body('title').optional().trim().notEmpty().isLength({ max: 255 }),
    body('description').optional().trim().notEmpty(),
    body('priority')
      .optional()
      .isIn(['Niski', 'Srednji', 'Visoki', 'Hitni'])
      .withMessage('Nevažeći prioritet'),
    body('assigneeId')
      .optional()
      .custom((value) => {
        if (value === null || value === '') return true;
        const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
        if (!uuidRegex.test(value)) {
          throw new Error('Nevažeći ID tehničara');
        }
        return true;
      }),
    body('assetId')
      .optional()
      .custom((value) => {
        if (value === null || value === '') return true;
        const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
        if (!uuidRegex.test(value)) {
          throw new Error('Nevažeći ID imovine');
        }
        return true;
      }),
  ],
  validate,
  auditTicketUpdate(),
  ticketsController.updateTicket
);

/**
 * PATCH /api/v1/tickets/:id/status
 * Change ticket status
 * Access: Tehničar (assigned), Administrator (all)
 */
router.patch(
  '/:id/status',
  authMiddleware,
  requireRole('Registrirani_Korisnik', 'Tehničar', 'Administrator'),
  [
    param('id').isUUID().withMessage('Nevažeći ID tiketa'),
    body('status')
      .notEmpty()
      .withMessage('Status je obavezan')
      .isIn(['Novo', 'U radu', 'Na čekanju', 'Riješeno', 'Zatvoreno'])
      .withMessage('Nevažeći status'),
  ],
  validate,
  auditTicketStatusChange(),
  ticketsController.updateTicketStatus
);

/**
 * GET /api/v1/tickets/:id/history
 * Get ticket change history
 * Access: Creator, Assignee, Administrator
 */
router.get(
  '/:id/history',
  authMiddleware,
  requireRole('Registrirani_Korisnik', 'Tehničar', 'Administrator'),
  [param('id').isUUID().withMessage('Nevažeći ID tiketa')],
  validate,
  ticketsController.getTicketHistory
);

/**
 * GET /api/v1/tickets/:id/comments
 * Get ticket comments
 * Access: Creator, Assignee, Tehničar, Administrator
 */
router.get(
  '/:id/comments',
  authMiddleware,
  requireRole('Registrirani_Korisnik', 'Tehničar', 'Administrator'),
  [
    param('id').isUUID().withMessage('Nevažeći ID tiketa'),
    query('page').optional().isInt({ min: 1 }),
    query('limit').optional().isInt({ min: 1, max: 100 }),
  ],
  validate,
  ticketsController.getTicketComments
);

/**
 * POST /api/v1/tickets/:id/comments
 * Add a comment to a ticket
 * Access: Creator, Assignee, Tehničar, Administrator
 */
router.post(
  '/:id/comments',
  authMiddleware,
  requireRole('Registrirani_Korisnik', 'Tehničar', 'Administrator'),
  [
    param('id').isUUID().withMessage('Nevažeći ID tiketa'),
    body('content').trim().notEmpty().withMessage('Sadržaj komentara je obavezan'),
  ],
  validate,
  ticketsController.createTicketComment
);

/**
 * DELETE /api/v1/tickets/:id
 * Delete a ticket
 * Access: Administrator only
 */
router.delete(
  '/:id',
  authMiddleware,
  requireRole('Administrator'),
  [param('id').isUUID().withMessage('Nevažeći ID tiketa')],
  validate,
  ticketsController.deleteTicket
);

export default router;
