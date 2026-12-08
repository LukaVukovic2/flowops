/**
 * Workflow Routes
 * API endpoints for workflow automation management
 * Requirements: 4.1, 4.6, 4.9, 4.10
 */

import express from 'express';
import { body, param, query } from 'express-validator';
import { authMiddleware, requireRole } from '../middleware/auth.js';
import { validate } from '../middleware/validation.js';
import { 
  auditWorkflowCreation, 
  auditWorkflowUpdate, 
  auditWorkflowToggle, 
  auditWorkflowDeletion 
} from '../middleware/auditLogger.js';
import * as workflowsController from '../controllers/workflows.controller.js';

const router = express.Router();

/**
 * GET /api/v1/workflows
 * Get all workflow rules
 * Access: Administrator
 * Requirements: 4.1, 4.6
 */
router.get(
  '/',
  authMiddleware,
  requireRole('Administrator'),
  workflowsController.getWorkflows
);

/**
 * POST /api/v1/workflows
 * Create a new workflow rule
 * Access: Administrator
 * Requirements: 4.1
 */
router.post(
  '/',
  authMiddleware,
  requireRole('Administrator'),
  [
    body('name')
      .trim()
      .notEmpty()
      .withMessage('Naziv workflow pravila je obavezan')
      .isLength({ max: 255 })
      .withMessage('Naziv ne smije biti duži od 255 znakova'),
    body('description')
      .optional()
      .trim()
      .isString()
      .withMessage('Opis mora biti tekst'),
    body('isEnabled')
      .optional()
      .isBoolean()
      .withMessage('isEnabled mora biti boolean vrijednost'),
    body('triggerType')
      .notEmpty()
      .withMessage('Vrsta triggera je obavezna')
      .isIn(['ticket_created', 'ticket_status_changed', 'time_scheduled', 'external_status_changed'])
      .withMessage('Nevažeća vrsta triggera'),
    body('triggerConfig')
      .notEmpty()
      .withMessage('Konfiguracija triggera je obavezna')
      .isObject()
      .withMessage('Konfiguracija triggera mora biti objekt'),
    body('actions')
      .notEmpty()
      .withMessage('Akcije su obavezne')
      .isArray({ min: 1 })
      .withMessage('Akcije moraju biti niz s najmanje jednom akcijom'),
  ],
  validate,
  auditWorkflowCreation(),
  workflowsController.createWorkflow
);

/**
 * GET /api/v1/workflows/:id
 * Get a single workflow rule by ID
 * Access: Administrator
 * Requirements: 4.10
 */
router.get(
  '/:id',
  authMiddleware,
  requireRole('Administrator'),
  [param('id').isUUID().withMessage('Nevažeći ID workflow pravila')],
  validate,
  workflowsController.getWorkflowById
);

/**
 * PUT /api/v1/workflows/:id
 * Update a workflow rule
 * Access: Administrator
 * Requirements: 4.1
 */
router.put(
  '/:id',
  authMiddleware,
  requireRole('Administrator'),
  [
    param('id').isUUID().withMessage('Nevažeći ID workflow pravila'),
    body('name')
      .optional()
      .trim()
      .notEmpty()
      .withMessage('Naziv ne smije biti prazan')
      .isLength({ max: 255 })
      .withMessage('Naziv ne smije biti duži od 255 znakova'),
    body('description')
      .optional()
      .trim()
      .isString()
      .withMessage('Opis mora biti tekst'),
    body('isEnabled')
      .optional()
      .isBoolean()
      .withMessage('isEnabled mora biti boolean vrijednost'),
    body('triggerType')
      .optional()
      .isIn(['ticket_created', 'ticket_status_changed', 'time_scheduled', 'external_status_changed'])
      .withMessage('Nevažeća vrsta triggera'),
    body('triggerConfig')
      .optional()
      .isObject()
      .withMessage('Konfiguracija triggera mora biti objekt'),
    body('actions')
      .optional()
      .isArray({ min: 1 })
      .withMessage('Akcije moraju biti niz s najmanje jednom akcijom'),
  ],
  validate,
  auditWorkflowUpdate(),
  workflowsController.updateWorkflow
);

/**
 * DELETE /api/v1/workflows/:id
 * Delete a workflow rule
 * Access: Administrator
 * Requirements: 4.1
 */
router.delete(
  '/:id',
  authMiddleware,
  requireRole('Administrator'),
  [param('id').isUUID().withMessage('Nevažeći ID workflow pravila')],
  validate,
  auditWorkflowDeletion(),
  workflowsController.deleteWorkflow
);

/**
 * PATCH /api/v1/workflows/:id/toggle
 * Toggle workflow rule enabled status
 * Access: Administrator
 * Requirements: 4.6
 */
router.patch(
  '/:id/toggle',
  authMiddleware,
  requireRole('Administrator'),
  [
    param('id').isUUID().withMessage('Nevažeći ID workflow pravila'),
    body('isEnabled')
      .notEmpty()
      .withMessage('isEnabled je obavezan')
      .isBoolean()
      .withMessage('isEnabled mora biti boolean vrijednost'),
  ],
  validate,
  auditWorkflowToggle(),
  workflowsController.toggleWorkflow
);

/**
 * POST /api/v1/workflows/:id/test
 * Test workflow rule without activating (dry-run)
 * Access: Administrator
 * Requirements: 4.9
 */
router.post(
  '/:id/test',
  authMiddleware,
  requireRole('Administrator'),
  [
    param('id').isUUID().withMessage('Nevažeći ID workflow pravila'),
    body('testData')
      .optional()
      .isObject()
      .withMessage('Test podaci moraju biti objekt'),
  ],
  validate,
  workflowsController.testWorkflow
);

/**
 * GET /api/v1/workflows/:id/executions
 * Get execution history for a workflow rule
 * Access: Administrator
 * Requirements: 4.10
 */
router.get(
  '/:id/executions',
  authMiddleware,
  requireRole('Administrator'),
  [
    param('id').isUUID().withMessage('Nevažeći ID workflow pravila'),
    query('page').optional().isInt({ min: 1 }).withMessage('Nevažeći broj stranice'),
    query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Nevažeće ograničenje'),
  ],
  validate,
  workflowsController.getWorkflowExecutions
);

export default router;


/**
 * PATCH /api/v1/workflows/reorder
 * Update workflow priorities for execution order
 * Access: Administrator
 */
router.patch(
  '/reorder',
  authMiddleware,
  requireRole('Administrator'),
  [
    body('workflows')
      .isArray({ min: 1 })
      .withMessage('workflows array is required'),
    body('workflows.*.id')
      .isUUID()
      .withMessage('Each workflow must have a valid UUID'),
    body('workflows.*.priority')
      .isInt({ min: 0 })
      .withMessage('Priority must be a positive integer'),
  ],
  validate,
  workflowsController.updateWorkflowPriorities
);
