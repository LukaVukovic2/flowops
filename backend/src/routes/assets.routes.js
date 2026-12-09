/**
 * Asset Routes
 * API endpoints for IT asset management
 * Requirements: 8.4, 8.5, 17.3
 */

import express from 'express';
import { body, param, query } from 'express-validator';
import { authMiddleware, requireRole } from '../middleware/auth.js';
import { validate } from '../middleware/validation.js';
import * as assetsController from '../controllers/assets.controller.js';

const router = express.Router();

/**
 * GET /api/v1/assets/my-assets
 * Get assets assigned to the current user
 * Access: All authenticated users
 * Note: Must be before /:id route to avoid matching "my-assets" as an ID
 */
router.get(
  '/my-assets',
  authMiddleware,
  [
    query('page').optional().isInt({ min: 1 }).withMessage('Nevažeći broj stranice'),
    query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Nevažeće ograničenje'),
  ],
  validate,
  assetsController.getMyAssets
);

/**
 * GET /api/v1/assets
 * Get assets with filtering and pagination
 * Access: Tehničar, Administrator
 * Requirements: 8.8, 8.9, 17.3
 */
router.get(
  '/',
  authMiddleware,
  requireRole('Tehničar', 'Administrator'),
  [
    query('type')
      .optional()
      .isIn(['Hardver', 'Softver', 'Mrežna oprema', 'Periferija'])
      .withMessage('Nevažeća vrsta imovine'),
    query('status')
      .optional()
      .isIn(['Aktivno', 'Neaktivno', 'Održavanje', 'Otpisano'])
      .withMessage('Nevažeći status'),
    query('location').optional().isString().withMessage('Nevažeća lokacija'),
    query('page').optional().isInt({ min: 1 }).withMessage('Nevažeći broj stranice'),
    query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Nevažeće ograničenje'),
  ],
  validate,
  assetsController.getAssets
);

/**
 * POST /api/v1/assets
 * Create a new asset
 * Access: Tehničar, Administrator
 * Requirements: 8.1, 8.4
 */
router.post(
  '/',
  authMiddleware,
  requireRole('Tehničar', 'Administrator'),
  [
    body('name')
      .trim()
      .notEmpty()
      .withMessage('Naziv imovine je obavezan')
      .isLength({ max: 255 })
      .withMessage('Naziv ne smije biti duži od 255 znakova'),
    body('type')
      .notEmpty()
      .withMessage('Vrsta imovine je obavezna')
      .isIn(['Hardver', 'Softver', 'Mrežna oprema', 'Periferija'])
      .withMessage('Nevažeća vrsta imovine'),
    body('status')
      .notEmpty()
      .withMessage('Status je obavezan')
      .isIn(['Aktivno', 'Neaktivno', 'Održavanje', 'Otpisano'])
      .withMessage('Nevažeći status'),
    body('serialNumber')
      .optional({ checkFalsy: true })
      .trim()
      .isLength({ max: 100 })
      .withMessage('Serijski broj ne smije biti duži od 100 znakova'),
    body('model')
      .optional({ checkFalsy: true })
      .trim()
      .isLength({ max: 100 })
      .withMessage('Model ne smije biti duži od 100 znakova'),
    body('manufacturer')
      .optional({ checkFalsy: true })
      .trim()
      .isLength({ max: 100 })
      .withMessage('Proizvođač ne smije biti duži od 100 znakova'),
    body('location')
      .optional({ checkFalsy: true })
      .trim()
      .isLength({ max: 255 })
      .withMessage('Lokacija ne smije biti duža od 255 znakova'),
    body('purchaseDate')
      .optional({ checkFalsy: true })
      .isISO8601()
      .withMessage('Nevažeći datum kupnje'),
    body('warrantyExpiry')
      .optional({ checkFalsy: true })
      .isISO8601()
      .withMessage('Nevažeći datum isteka jamstva'),
    body('notes')
      .optional({ checkFalsy: true })
      .trim()
      .isString()
      .withMessage('Bilješke moraju biti tekst'),
    body('assignedTo')
      .optional({ checkFalsy: true })
      .custom((value) => {
        if (value === null || value === '' || value === undefined) return true;
        // Basic UUID v4 format check
        const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
        if (!uuidRegex.test(value)) {
          throw new Error('Nevažeći ID korisnika');
        }
        return true;
      }),
  ],
  validate,
  assetsController.createAsset
);

/**
 * GET /api/v1/assets/:id
 * Get a single asset by ID
 * Access: Tehničar, Administrator
 * Requirements: 8.4
 */
router.get(
  '/:id',
  authMiddleware,
  requireRole('Tehničar', 'Administrator'),
  [param('id').isUUID().withMessage('Nevažeći ID imovine')],
  validate,
  assetsController.getAssetById
);

/**
 * PUT /api/v1/assets/:id
 * Update an asset
 * Access: Tehničar, Administrator
 * Requirements: 8.4
 */
router.put(
  '/:id',
  authMiddleware,
  requireRole('Tehničar', 'Administrator'),
  [
    param('id').isUUID().withMessage('Nevažeći ID imovine'),
    body('name')
      .optional()
      .trim()
      .notEmpty()
      .withMessage('Naziv ne smije biti prazan')
      .isLength({ max: 255 })
      .withMessage('Naziv ne smije biti duži od 255 znakova'),
    body('type')
      .optional()
      .isIn(['Hardver', 'Softver', 'Mrežna oprema', 'Periferija'])
      .withMessage('Nevažeća vrsta imovine'),
    body('status')
      .optional()
      .isIn(['Aktivno', 'Neaktivno', 'Održavanje', 'Otpisano'])
      .withMessage('Nevažeći status'),
    body('serialNumber')
      .optional({ checkFalsy: true })
      .trim()
      .isLength({ max: 100 })
      .withMessage('Serijski broj ne smije biti duži od 100 znakova'),
    body('model')
      .optional({ checkFalsy: true })
      .trim()
      .isLength({ max: 100 })
      .withMessage('Model ne smije biti duži od 100 znakova'),
    body('manufacturer')
      .optional({ checkFalsy: true })
      .trim()
      .isLength({ max: 100 })
      .withMessage('Proizvođač ne smije biti duži od 100 znakova'),
    body('location')
      .optional({ checkFalsy: true })
      .trim()
      .isLength({ max: 255 })
      .withMessage('Lokacija ne smije biti duža od 255 znakova'),
    body('purchaseDate')
      .optional({ checkFalsy: true })
      .isISO8601()
      .withMessage('Nevažeći datum kupnje'),
    body('warrantyExpiry')
      .optional({ checkFalsy: true })
      .isISO8601()
      .withMessage('Nevažeći datum isteka jamstva'),
    body('notes')
      .optional({ checkFalsy: true })
      .trim()
      .isString()
      .withMessage('Bilješke moraju biti tekst'),
    body('assignedTo')
      .optional({ checkFalsy: true })
      .custom((value) => {
        if (value === null || value === '' || value === undefined) return true;
        // Basic UUID v4 format check
        const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
        if (!uuidRegex.test(value)) {
          throw new Error('Nevažeći ID korisnika');
        }
        return true;
      }),
  ],
  validate,
  assetsController.updateAsset
);

/**
 * DELETE /api/v1/assets/:id
 * Delete an asset
 * Access: Administrator only
 * Requirements: 8.5
 */
router.delete(
  '/:id',
  authMiddleware,
  requireRole('Administrator'),
  [param('id').isUUID().withMessage('Nevažeći ID imovine')],
  validate,
  assetsController.deleteAsset
);

/**
 * GET /api/v1/assets/:id/tickets
 * Get all tickets linked to a specific asset
 * Access: Tehničar, Administrator
 * Requirements: 8.6, 8.7, 17.3
 */
router.get(
  '/:id/tickets',
  authMiddleware,
  requireRole('Tehničar', 'Administrator'),
  [
    param('id').isUUID().withMessage('Nevažeći ID imovine'),
    query('page').optional().isInt({ min: 1 }).withMessage('Nevažeći broj stranice'),
    query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Nevažeće ograničenje'),
  ],
  validate,
  assetsController.getAssetTickets
);

export default router;
