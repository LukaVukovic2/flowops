/**
 * External Service Routes
 * Routes for external service status API
 * Requirements: 7.5, 7.7, 7.8, 7.9
 */

import express from 'express';
import { param } from 'express-validator';
import { authMiddleware, requireRole } from '../middleware/auth.js';
import { validate } from '../middleware/validation.js';
import * as ExternalController from '../controllers/external.controller.js';

const router = express.Router();

/**
 * @route   GET /api/v1/external/status
 * @desc    Get all external service statuses
 * @access  Public (visible on dashboard for all users)
 * Requirements: 7.5, 7.7, 7.8, 7.9
 */
router.get('/status', ExternalController.getAllExternalStatuses);

/**
 * @route   GET /api/v1/external/status/:serviceName
 * @desc    Get status for a specific external service
 * @access  Public
 * Requirements: 7.5, 7.7, 7.8, 7.9
 */
router.get(
  '/status/:serviceName',
  [param('serviceName').trim().notEmpty().withMessage('Naziv usluge je obavezan')],
  validate,
  ExternalController.getServiceStatus
);

/**
 * @route   POST /api/v1/external/status/:serviceName/refresh
 * @desc    Force refresh status for a specific service (bypass cache)
 * @access  Tehničar, Administrator
 */
router.post(
  '/status/:serviceName/refresh',
  authMiddleware,
  requireRole('Tehničar', 'Administrator'),
  [param('serviceName').trim().notEmpty().withMessage('Naziv usluge je obavezan')],
  validate,
  ExternalController.refreshServiceStatus
);

export default router;
