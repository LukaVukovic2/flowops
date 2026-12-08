/**
 * Audit Logs Routes
 * Administrator-only endpoints for viewing audit logs
 * Requirements: 16.7, 16.8, 16.9
 */

import express from 'express';
import { query } from 'express-validator';
import { getAuditLogs } from '../services/audit.service.js';
import { authMiddleware, requireRole } from '../middleware/auth.js';
import { validate } from '../middleware/validation.js';
import logger from '../utils/logger.js';

const router = express.Router();

/**
 * GET /api/v1/audit-logs
 * Get audit logs with filtering (Administrator only)
 * 
 * Query Parameters:
 * - userId: Filter by user ID
 * - actionType: Filter by action type
 * - resourceType: Filter by resource type
 * - fromDate: Filter from date (ISO string)
 * - toDate: Filter to date (ISO string)
 * - page: Page number (default: 1)
 * - limit: Items per page (default: 50)
 * 
 * Requirements: 16.7, 16.8, 16.9
 */
router.get(
  '/',
  authMiddleware,
  requireRole('Administrator'),
  [
    query('userId').optional().isUUID().withMessage('Nevažeći ID korisnika'),
    query('actionType').optional().isString().withMessage('Nevažeća vrsta akcije'),
    query('resourceType').optional().isString().withMessage('Nevažeća vrsta resursa'),
    query('fromDate').optional().isISO8601().withMessage('Nevažeći početni datum'),
    query('toDate').optional().isISO8601().withMessage('Nevažeći završni datum'),
    query('page').optional().isInt({ min: 1 }).withMessage('Nevažeći broj stranice'),
    query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Nevažeće ograničenje'),
  ],
  validate,
  async (req, res, next) => {
    try {
      const {
        userId,
        actionType,
        resourceType,
        fromDate,
        toDate,
        page,
        limit
      } = req.query;

      // Build filters object
      const filters = {
        ...(userId && { userId }),
        ...(actionType && { actionType }),
        ...(resourceType && { resourceType }),
        ...(fromDate && { fromDate }),
        ...(toDate && { toDate }),
        ...(page && { page: parseInt(page, 10) }),
        ...(limit && { limit: parseInt(limit, 10) })
      };

      // Get audit logs from service
      const result = await getAuditLogs(filters);

      res.json(result);
    } catch (error) {
      logger.error('Error fetching audit logs:', error);
      next(error);
    }
  }
);

export default router;
