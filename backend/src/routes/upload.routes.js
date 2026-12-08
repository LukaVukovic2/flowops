/**
 * Upload Routes
 * API endpoints for file uploads
 * Requirements: 2.1 - Ticket attachment support
 */

import express from 'express';
import multer from 'multer';
import { authMiddleware } from '../middleware/auth.js';
import * as uploadController from '../controllers/upload.controller.js';

const router = express.Router();

// Configure multer for memory storage
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB max file size
  },
  fileFilter: (req, file, cb) => {
    const allowedMimes = [
      'image/jpeg',
      'image/png',
      'image/gif',
      'image/webp',
      'application/pdf'
    ];
    
    if (allowedMimes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Nepodržani format datoteke'), false);
    }
  }
});

/**
 * POST /api/v1/upload/ticket-attachment
 * Upload a file for ticket attachment
 * Access: All authenticated users
 */
router.post(
  '/ticket-attachment',
  authMiddleware,
  upload.single('file'),
  uploadController.uploadTicketAttachment
);

// Error handler for multer errors
router.use((error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        error: {
          code: 'FILE_TOO_LARGE',
          message: 'Datoteka je prevelika. Maksimalna veličina je 5MB.',
        },
      });
    }
  }
  
  if (error.message === 'Nepodržani format datoteke') {
    return res.status(400).json({
      error: {
        code: 'INVALID_FILE_TYPE',
        message: error.message,
      },
    });
  }

  next(error);
});

export default router;
