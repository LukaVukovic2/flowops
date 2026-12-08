/**
 * AI Controller
 * Handles AI chatbot requests
 * Requirements: 7.1, 7.2, 7.3, 7.5, 7.6
 */

import { aiChatManager } from '../services/external.service.js';
import { AppError } from '../utils/errors.js';

/**
 * POST /api/v1/ai/chat
 * Send message to AI assistant and get response
 * Access: Authenticated users (Registrirani_Korisnik, Tehničar, Administrator)
 */
export async function sendChatMessage(req, res) {
  try {
    const { message } = req.body;
    const userId = req.user.id;

    // Validate message
    if (!message || typeof message !== 'string' || message.trim().length === 0) {
      throw new AppError('Poruka je obavezna', 400, 'VALIDATION_ERROR');
    }

    if (message.length > 1000) {
      throw new AppError('Poruka ne smije biti duža od 1000 znakova', 400, 'VALIDATION_ERROR');
    }

    // Check if AI is available
    if (!aiChatManager.isAvailable()) {
      return res.status(503).json({
        success: false,
        error: {
          code: 'SERVICE_UNAVAILABLE',
          message: 'AI asistent trenutno nije dostupan. Molimo otvorite ticket za pomoć.'
        }
      });
    }

    // Send message to AI
    const response = await aiChatManager.chat(userId, message.trim());

    // Return response
    if (response.success) {
      res.status(200).json({
        success: true,
        data: {
          message: response.message,
          timestamp: response.timestamp
        }
      });
    } else {
      // AI returned error
      res.status(503).json({
        success: false,
        error: {
          code: 'AI_ERROR',
          message: response.message,
          errorType: response.errorType
        }
      });
    }
  } catch (error) {
    console.error('AI chat error:', error);
    
    if (error instanceof AppError) {
      res.status(error.statusCode).json({
        success: false,
        error: {
          code: error.code,
          message: error.message
        }
      });
    } else {
      res.status(500).json({
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Došlo je do greške pri obradi poruke'
        }
      });
    }
  }
}

/**
 * DELETE /api/v1/ai/conversation
 * Clear conversation history for current user
 * Access: Authenticated users
 */
export async function clearConversation(req, res) {
  try {
    const userId = req.user.id;
    
    aiChatManager.clearConversationHistory(userId);
    
    res.status(200).json({
      success: true,
      message: 'Razgovor je obrisan'
    });
  } catch (error) {
    console.error('Clear conversation error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Došlo je do greške pri brisanju razgovora'
      }
    });
  }
}

/**
 * GET /api/v1/ai/status
 * Check if AI assistant is available
 * Access: Public
 */
export async function getAIStatus(req, res) {
  try {
    const isAvailable = aiChatManager.isAvailable();
    
    res.status(200).json({
      success: true,
      data: {
        available: isAvailable,
        message: isAvailable 
          ? 'AI asistent je dostupan' 
          : 'AI asistent trenutno nije konfiguriran'
      }
    });
  } catch (error) {
    console.error('AI status check error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Došlo je do greške pri provjeri statusa'
      }
    });
  }
}
