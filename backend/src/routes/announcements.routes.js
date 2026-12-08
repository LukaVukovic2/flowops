/**
 * Announcement Routes
 * API endpoints for announcement management
 * Requirements: 3.1, 3.2, 3.3, 3.6, 3.7, 3.8, 17.2
 */

import express from 'express';
import { body, param, query } from 'express-validator';
import { authMiddleware, requireRole, optionalAuthMiddleware } from '../middleware/auth.js';
import { validate } from '../middleware/validation.js';
import {
  getAnnouncementsList,
  getAnnouncementByIdHandler,
  createAnnouncementHandler,
  updateAnnouncementHandler,
  publishAnnouncementHandler,
  deleteAnnouncementHandler,
} from '../controllers/announcements.controller.js';
import {
  getCategories,
  createAnnouncementCategory,
  getCategoryByIdHandler,
  updateCategoryHandler,
  deleteCategoryHandler,
} from '../controllers/announcementCategories.controller.js';

const router = express.Router();

// ==================== ANNOUNCEMENT CATEGORY ROUTES ====================
// Note: Category routes must be defined BEFORE announcement /:id routes
// to prevent /categories from being interpreted as an announcement ID

/**
 * GET /api/v1/announcements/categories
 * Get announcement categories
 * Access: Public
 * Requirements: 3.2
 */
router.get('/categories', getCategories);

/**
 * POST /api/v1/announcements/categories
 * Create new announcement category
 * Access: Administrator only
 * Requirements: 3.2
 */
router.post(
  '/categories',
  authMiddleware,
  requireRole('Administrator'),
  [
    body('name')
      .trim()
      .notEmpty()
      .withMessage('Naziv kategorije je obavezan')
      .isLength({ max: 100 })
      .withMessage('Naziv ne smije biti duži od 100 znakova'),
    body('description')
      .optional()
      .trim()
      .isString()
      .withMessage('Opis mora biti tekst'),
    body('color')
      .optional()
      .matches(/^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/)
      .withMessage('Boja mora biti u hex formatu (npr. #3B82F6)'),
  ],
  validate,
  createAnnouncementCategory
);

/**
 * GET /api/v1/announcements/categories/:id
 * Get specific category by ID
 * Access: Public
 */
router.get(
  '/categories/:id',
  [param('id').isUUID().withMessage('Nevažeći ID kategorije')],
  validate,
  getCategoryByIdHandler
);

/**
 * PUT /api/v1/announcements/categories/:id
 * Update announcement category
 * Access: Administrator only
 */
router.put(
  '/categories/:id',
  authMiddleware,
  requireRole('Administrator'),
  [
    param('id').isUUID().withMessage('Nevažeći ID kategorije'),
    body('name')
      .optional()
      .trim()
      .notEmpty()
      .withMessage('Naziv ne smije biti prazan')
      .isLength({ max: 100 })
      .withMessage('Naziv ne smije biti duži od 100 znakova'),
    body('description')
      .optional()
      .trim()
      .isString()
      .withMessage('Opis mora biti tekst'),
    body('color')
      .optional()
      .matches(/^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/)
      .withMessage('Boja mora biti u hex formatu (npr. #3B82F6)'),
  ],
  validate,
  updateCategoryHandler
);

/**
 * DELETE /api/v1/announcements/categories/:id
 * Delete announcement category
 * Access: Administrator only
 * Note: Announcements with this category will have category_id set to NULL
 */
router.delete(
  '/categories/:id',
  authMiddleware,
  requireRole('Administrator'),
  [param('id').isUUID().withMessage('Nevažeći ID kategorije')],
  validate,
  deleteCategoryHandler
);

// ==================== ANNOUNCEMENT ROUTES ====================

/**
 * GET /api/v1/announcements/public
 * Get published announcements for public view (no authentication required)
 * Requirements: Public access to announcements
 */
router.get(
  '/public',
  [
    query('categoryId').optional().isUUID().withMessage('Nevažeći ID kategorije'),
    query('page').optional().isInt({ min: 1 }).withMessage('Nevažeći broj stranice'),
    query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Nevažeće ograničenje'),
  ],
  validate,
  getAnnouncementsList
);

/**
 * GET /api/v1/announcements
 * List announcements with filtering
 * - Public/Registrirani_Korisnik: Only published announcements
 * - Tehničar/Administrator: All announcements (including unpublished)
 * Requirements: 3.3, 17.2
 */
router.get(
  '/',
  optionalAuthMiddleware,
  [
    query('categoryId').optional().isUUID().withMessage('Nevažeći ID kategorije'),
    query('authorId').optional().isUUID().withMessage('Nevažeći ID autora'),
    query('page').optional().isInt({ min: 1 }).withMessage('Nevažeći broj stranice'),
    query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Nevažeće ograničenje'),
  ],
  validate,
  getAnnouncementsList
);

/**
 * POST /api/v1/announcements
 * Create new announcement
 * Access: Tehničar, Administrator
 * Requirements: 3.1
 */
router.post(
  '/',
  authMiddleware,
  requireRole('Tehničar', 'Administrator'),
  [
    body('title')
      .trim()
      .notEmpty()
      .withMessage('Naslov je obavezan')
      .isLength({ max: 255 })
      .withMessage('Naslov ne smije biti duži od 255 znakova'),
    body('content')
      .trim()
      .notEmpty()
      .withMessage('Sadržaj je obavezan'),
    body('categoryId')
      .optional({ nullable: true, checkFalsy: true })
      .custom((value) => {
        // Allow null, undefined, or empty string
        if (!value || value === '' || value === null) {
          return true;
        }
        // Otherwise must be a valid UUID
        const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
        if (!uuidRegex.test(value)) {
          throw new Error('Nevažeći ID kategorije');
        }
        return true;
      }),
    body('imageUrl')
      .optional({ nullable: true, checkFalsy: true })
      .custom((value) => {
        // Allow null, undefined, or empty string
        if (!value || value === '' || value === null) {
          return true;
        }
        // Otherwise must be a valid URL
        try {
          new URL(value);
          return true;
        } catch {
          throw new Error('Nevažeći URL slike');
        }
      }),
  ],
  validate,
  createAnnouncementHandler
);

/**
 * GET /api/v1/announcements/:id
 * Get single announcement by ID
 * - Public: Only if published
 * - Tehničar/Administrator: Any announcement
 */
router.get(
  '/:id',
  optionalAuthMiddleware,
  [param('id').isUUID().withMessage('Nevažeći ID obavijesti')],
  validate,
  getAnnouncementByIdHandler
);

/**
 * PUT /api/v1/announcements/:id
 * Update announcement
 * Access: 
 * - Tehničar: Only own unpublished announcements
 * - Administrator: Any announcement
 * Requirements: 3.6, 3.7
 */
router.put(
  '/:id',
  authMiddleware,
  requireRole('Tehničar', 'Administrator'),
  [
    param('id').isUUID().withMessage('Nevažeći ID obavijesti'),
    body('title')
      .optional()
      .trim()
      .notEmpty()
      .withMessage('Naslov ne smije biti prazan')
      .isLength({ max: 255 })
      .withMessage('Naslov ne smije biti duži od 255 znakova'),
    body('content')
      .optional()
      .trim()
      .notEmpty()
      .withMessage('Sadržaj ne smije biti prazan'),
    body('categoryId')
      .optional({ nullable: true, checkFalsy: true })
      .custom((value) => {
        // Allow null, undefined, or empty string
        if (!value || value === '' || value === null) {
          return true;
        }
        // Otherwise must be a valid UUID
        const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
        if (!uuidRegex.test(value)) {
          throw new Error('Nevažeći ID kategorije');
        }
        return true;
      }),
    body('imageUrl')
      .optional({ nullable: true, checkFalsy: true })
      .custom((value) => {
        // Allow null, undefined, or empty string
        if (!value || value === '' || value === null) {
          return true;
        }
        // Otherwise must be a valid URL
        try {
          new URL(value);
          return true;
        } catch {
          throw new Error('Nevažeći URL slike');
        }
      }),
  ],
  validate,
  updateAnnouncementHandler
);

/**
 * PATCH /api/v1/announcements/:id/publish
 * Publish or unpublish announcement
 * Access: Tehničar, Administrator
 * Requirements: 3.3
 */
router.patch(
  '/:id/publish',
  authMiddleware,
  requireRole('Tehničar', 'Administrator'),
  [
    param('id').isUUID().withMessage('Nevažeći ID obavijesti'),
    body('isPublished')
      .notEmpty()
      .withMessage('isPublished je obavezan')
      .isBoolean()
      .withMessage('isPublished mora biti boolean vrijednost'),
  ],
  validate,
  publishAnnouncementHandler
);

/**
 * DELETE /api/v1/announcements/:id
 * Soft delete announcement
 * Access: 
 * - Tehničar: Only own announcements
 * - Administrator: Any announcement
 * Requirements: 3.8
 */
router.delete(
  '/:id',
  authMiddleware,
  requireRole('Tehničar', 'Administrator'),
  [param('id').isUUID().withMessage('Nevažeći ID obavijesti')],
  validate,
  deleteAnnouncementHandler
);

export default router;
