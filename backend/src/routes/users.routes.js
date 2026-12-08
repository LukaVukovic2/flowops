/**
 * Users Routes
 * Defines routes for user management (Administrator only)
 * Requirements: 5.1, 5.2, 5.3, 5.6, 5.9
 */

import express from 'express';
import { body, param, query } from 'express-validator';
import { authMiddleware, requireRole } from '../middleware/auth.js';
import { validate } from '../middleware/validation.js';
import { 
  auditRoleChange, 
  auditUserDeactivation, 
  auditUserActivation, 
  auditPasswordReset 
} from '../middleware/auditLogger.js';
import * as usersController from '../controllers/users.controller.js';

const router = express.Router();

// All user management routes require Administrator role
// Requirement 5.9: Require Administrator role for user administration functions

/**
 * GET /api/v1/users/assignable
 * Get list of users for assignment purposes (accessible to Tehničar and Administrator)
 * Returns active users only
 */
router.get(
  '/assignable',
  authMiddleware,
  requireRole('Tehničar', 'Administrator'),
  [
    query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Nevažeće ograničenje'),
    query('role')
      .optional()
      .isIn(['Posjetitelj', 'Registrirani_Korisnik', 'Tehničar', 'Administrator'])
      .withMessage('Nevažeća uloga'),
  ],
  validate,
  usersController.getAssignableUsers
);

/**
 * GET /api/v1/users
 * Get all users with pagination and role filtering
 * Requirement: 5.1, 5.5
 */
router.get(
  '/',
  authMiddleware,
  requireRole('Administrator'),
  [
    query('role')
      .optional()
      .isIn(['Posjetitelj', 'Registrirani_Korisnik', 'Tehničar', 'Administrator'])
      .withMessage('Nevažeća uloga'),
    query('page').optional().isInt({ min: 1 }).withMessage('Nevažeći broj stranice'),
    query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Nevažeće ograničenje'),
  ],
  validate,
  usersController.getUsers
);

/**
 * GET /api/v1/users/:id
 * Get a single user by ID
 * Requirement: 5.5
 */
router.get(
  '/:id',
  authMiddleware,
  requireRole('Administrator'),
  [param('id').isUUID().withMessage('Nevažeći ID korisnika')],
  validate,
  usersController.getUserById
);

/**
 * PUT /api/v1/users/:id
 * Update user profile information
 * Users can update their own profile, Administrators can update any profile
 */
router.put(
  '/:id',
  authMiddleware,
  [
    param('id').isUUID().withMessage('Nevažeći ID korisnika'),
    body('first_name').optional().trim().notEmpty().withMessage('Ime ne može biti prazno'),
    body('last_name').optional().trim().notEmpty().withMessage('Prezime ne može biti prazno'),
    body('email').optional().trim().isEmail().withMessage('Nevažeća email adresa'),
  ],
  validate,
  usersController.updateUserProfile
);

/**
 * PATCH /api/v1/users/:id/role
 * Change user role
 * Requirement: 5.2, 5.7, 5.8
 */
router.patch(
  '/:id/role',
  authMiddleware,
  requireRole('Administrator'),
  [
    param('id').isUUID().withMessage('Nevažeći ID korisnika'),
    body('role')
      .notEmpty()
      .withMessage('Uloga je obavezna')
      .isIn(['Posjetitelj', 'Registrirani_Korisnik', 'Tehničar', 'Administrator'])
      .withMessage('Nevažeća uloga'),
  ],
  validate,
  auditRoleChange(),
  usersController.updateUserRole
);

/**
 * PATCH /api/v1/users/:id/deactivate
 * Deactivate user account
 * Requirement: 5.3, 5.4, 5.7, 5.8
 */
router.patch(
  '/:id/deactivate',
  authMiddleware,
  requireRole('Administrator'),
  [param('id').isUUID().withMessage('Nevažeći ID korisnika')],
  validate,
  auditUserDeactivation(),
  usersController.deactivateUser
);

/**
 * PATCH /api/v1/users/:id/activate
 * Activate user account
 */
router.patch(
  '/:id/activate',
  authMiddleware,
  requireRole('Administrator'),
  [param('id').isUUID().withMessage('Nevažeći ID korisnika')],
  validate,
  auditUserActivation(),
  usersController.activateUser
);

/**
 * PATCH /api/v1/users/:id/reset-password
 * Reset user password
 * Requirement: 5.6, 5.7
 */
router.patch(
  '/:id/reset-password',
  authMiddleware,
  requireRole('Administrator'),
  [
    param('id').isUUID().withMessage('Nevažeći ID korisnika'),
    body('newPassword')
      .notEmpty()
      .withMessage('Nova lozinka je obavezna')
      .isLength({ min: 8 })
      .withMessage('Lozinka mora imati najmanje 8 znakova'),
  ],
  validate,
  auditPasswordReset(),
  usersController.resetUserPassword
);

export default router;
