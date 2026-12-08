/**
 * Upload Controller
 * Handles file upload requests
 * Requirements: 2.1 - Ticket attachment support
 */

import * as uploadService from '../services/upload.service.js';
import logger from '../utils/logger.js';

/**
 * POST /api/v1/upload/ticket-attachment
 * Upload a file for ticket attachment
 * Access: All authenticated users
 */
export async function uploadTicketAttachment(req, res) {
  try {
    // Check if file exists
    if (!req.file) {
      return res.status(400).json({
        error: {
          code: 'NO_FILE',
          message: 'Datoteka nije pronađena',
        },
      });
    }

    const { buffer, originalname, mimetype } = req.file;
    const userId = req.user.userId;

    // Upload file
    const publicUrl = await uploadService.uploadFile(
      buffer,
      originalname,
      mimetype,
      userId
    );

    logger.info(`File uploaded by user ${userId}: ${originalname}`);

    res.status(200).json({
      success: true,
      data: {
        url: publicUrl,
        fileName: originalname,
      },
    });

  } catch (error) {
    logger.error('Upload error:', error);

    // Handle specific error messages
    const errorMessage = error.message || 'Greška pri učitavanju datoteke';
    const statusCode = error.message.includes('prevelika') || error.message.includes('Nepodržani') 
      ? 400 
      : 500;

    res.status(statusCode).json({
      error: {
        code: 'UPLOAD_ERROR',
        message: errorMessage,
      },
    });
  }
}
