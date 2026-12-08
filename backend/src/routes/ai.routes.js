/**
 * AI Assistant Routes
 * Routes for AI chatbot functionality
 * Requirements: 7.5, 7.7, 7.8, 7.9
 */

import express from 'express';
import { body } from 'express-validator';
import { authMiddleware } from '../middleware/auth.js';
import { validate } from '../middleware/validation.js';
import * as AIController from '../controllers/ai.controller.js';

const router = express.Router();

/**
 * @route   POST /api/v1/ai/chat
 * @desc    Send message to AI assistant
 * @access  Authenticated (Registrirani_Korisnik, Tehničar, Administrator)
 * Requirements: 7.1, 7.2, 7.3, 7.5
 */
router.post(
  '/chat',
  authMiddleware,
  [
    body('message')
      .trim()
      .notEmpty()
      .withMessage('Poruka je obavezna')
      .isLength({ max: 1000 })
      .withMessage('Poruka ne smije biti duža od 1000 znakova')
  ],
  validate,
  AIController.sendChatMessage
);

/**
 * @route   DELETE /api/v1/ai/conversation
 * @desc    Clear conversation history
 * @access  Authenticated
 */
router.delete(
  '/conversation',
  authMiddleware,
  AIController.clearConversation
);

/**
 * @route   GET /api/v1/ai/status
 * @desc    Check if AI assistant is available
 * @access  Public
 */
router.get('/status', AIController.getAIStatus);

export default router;
