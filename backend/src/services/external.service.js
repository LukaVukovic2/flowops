/**
 * External Service Integration
 * Handles Google Gemini API for AI-powered support chatbot
 * Requirements: 7.1, 7.2, 7.3
 */

import axios from 'axios';
import externalConfig from '../config/external.js';

/**
 * GeminiService class for AI-powered support chatbot
 * Using Google's Gemini API (FREE and FAST!)
 * Requirement 7.1: Integrate with at least one External_Service API (Gemini)
 * Requirement 7.2: Make HTTP request and parse JSON response
 * Requirement 7.3: Handle API errors gracefully with fallback messages in Croatian
 */
class GeminiService {
  constructor() {
    this.apiKey = externalConfig.geminiApiKey;
    this.timeout = externalConfig.requestTimeoutMs;
    this.model = 'gemini-3.5-flash'; // Fast and free model
    this.systemPrompt = `Ti si AI asistent za IT service desk platformu FlowOps. Tvoja jedina uloga je pomoći korisnicima s uobičajenim IT problemima prije nego što otvore ticket. Ne odgovaraj na pitanja koja nisu relevantna.

Odgovaraj na hrvatskom jeziku, budi profesionalan, koncizan i jasan. 

VAŽNO: 
- Odgovaraj KRATKO i KONCIZNO. Maksimalno 3-5 rečenica.
- NE koristi Markdown formatiranje (zvjezdice, hashtag, podvlake). Koristi samo običan tekst.

Fokusiraj se na:
- Resetiranje lozinke
- VPN probleme
- Probleme s printerima
- Probleme s emailom
- Osnovne mrežne probleme
- Probleme sa softverom (Office, Teams, itd.)

Ako problem ne možeš riješiti, ljubazno predloži korisniku da otvori ticket za detaljniju pomoć.`;
  }

  /**
   * Build Gemini API URL with API key
   */
  getApiUrl() {
    return `https://generativelanguage.googleapis.com/v1beta/models/${this.model}:generateContent?key=${this.apiKey}`;
  }

  /**
   * Send message to Google Gemini and get response
   * @param {string} userMessage - User's message
   * @param {Array} conversationHistory - Previous messages (optional)
   * @returns {Promise<Object>} AI response with message and metadata
   */
  async sendMessage(userMessage, conversationHistory = []) {
    try {
      // Check if API key is configured
      if (!this.apiKey || this.apiKey === 'your-gemini-api-key-here') {
        throw new Error('Gemini API key not configured');
      }

      // Build conversation for Gemini format
      const contents = [];
      
      // Add system instructions as first exchange
      contents.push({
        role: 'user',
        parts: [{ text: this.systemPrompt }]
      });
      contents.push({
        role: 'model',
        parts: [{ text: 'Razumijem. Spreman sam pomoći korisnicima s IT problemima na hrvatskom jeziku.' }]
      });
      
      // Add conversation history
      for (const msg of conversationHistory) {
        contents.push({
          role: msg.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: msg.content }]
        });
      }
      
      // Add current user message
      contents.push({
        role: 'user',
        parts: [{ text: userMessage }]
      });

      // Requirement 7.2: Make HTTP request to External_Service API (Gemini)
      const response = await axios.post(
        this.getApiUrl(),
        {
          contents: contents,
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 1024, // Balanced: long enough but won't timeout
            topP: 1,
          }
        },
        {
          timeout: this.timeout,
          headers: {
            'Content-Type': 'application/json'
          }
        }
      );

      // Requirement 7.2: Parse JSON response extracting AI message
      const { candidates } = response.data;
      
      if (!candidates || candidates.length === 0) {
        throw new Error('Invalid API response: no candidates returned');
      }

      const aiMessage = candidates[0].content.parts[0].text;

      return {
        message: aiMessage,
        tokensUsed: 0, // Gemini doesn't expose token count easily
        timestamp: new Date().toISOString(),
        success: true
      };

    } catch (error) {
      // Requirement 7.3: Handle API errors gracefully with fallback messages in Croatian
      console.error('Gemini API error:', error.message);
      console.error('Error details:', error.response?.data || 'No response data');
      console.error('Status code:', error.response?.status || 'No status');
      
      return this.getFallbackResponse(error);
    }
  }

  /**
   * Get fallback response when API fails
   * Requirement 7.3: Display fallback message in Croatian
   * 
   * @param {Error} error - The error that occurred
   * @returns {Object} Fallback response object
   */
  getFallbackResponse(error) {
    let message = 'Nažalost, AI asistent trenutno nije dostupan. Molimo otvorite ticket za pomoć.';
    let errorType = 'unknown';
    
    if (error.code === 'ECONNABORTED') {
      message = 'Vrijeme čekanja za odgovor je isteklo. Pokušajte ponovno ili otvorite ticket.';
      errorType = 'timeout';
    } else if (error.code === 'ENOTFOUND' || error.code === 'EAI_AGAIN') {
      message = 'AI servis trenutno nije dostupan. Molimo pokušajte kasnije ili otvorite ticket.';
      errorType = 'network';
    } else if (error.response) {
      // API returned error response
      if (error.response.status === 400) {
        message = 'Nevažeći zahtjev prema AI servisu. Molimo kontaktirajte administratora.';
        errorType = 'bad_request';
      } else if (error.response.status === 403) {
        message = 'AI servis nije pravilno konfiguriran. Molimo kontaktirajte administratora.';
        errorType = 'auth';
      } else if (error.response.status === 429) {
        message = 'Prekoračeno ograničenje zahtjeva. Pokušajte ponovno za nekoliko minuta.';
        errorType = 'rate_limit';
      } else if (error.response.status >= 500) {
        message = 'AI servis doživljava tehničke poteškoće. Molimo otvorite ticket.';
        errorType = 'server_error';
      } else if (error.message.includes('API key not configured')) {
        message = 'AI asistent nije konfiguriran. Za pomoć otvorite ticket.';
        errorType = 'config';
      }
    }

    return {
      message,
      errorType,
      timestamp: new Date().toISOString(),
      success: false,
      error: true
    };
  }

  /**
   * Validate Gemini API configuration
   * @returns {boolean} True if API is properly configured
   */
  isConfigured() {
    return this.apiKey && this.apiKey !== 'your-gemini-api-key-here';
  }
}
      
/**
 * AI Chat Manager
 * Manages conversation history and rate limiting
 */
class AIChatManager {
  constructor() {
    this.geminiService = new GeminiService();
    this.conversationCache = new Map(); // userId -> conversation history
    this.maxConversationLength = 10; // Keep last 10 messages
  }

  /**
   * Send message to AI and get response
   * @param {string} userId - User ID for conversation tracking
   * @param {string} message - User's message
   * @returns {Promise<Object>} AI response
   */
  async chat(userId, message) {
    try {
      // Get user's conversation history
      const history = this.getConversationHistory(userId);
      
      // Send to Gemini
      const response = await this.geminiService.sendMessage(message, history);
      
      // Update conversation history if successful
      if (response.success) {
        this.addToConversationHistory(userId, {
          role: 'user',
          content: message
        });
        this.addToConversationHistory(userId, {
          role: 'assistant',
          content: response.message
        });
      }
      
      return response;
    } catch (error) {
      console.error('AI Chat error:', error);
      return {
        message: 'Došlo je do greške pri obradi poruke. Molimo pokušajte ponovno.',
        success: false,
        error: true
      };
    }
  }

  /**
   * Get conversation history for a user
   * @param {string} userId - User ID
   * @returns {Array} Conversation messages
   */
  getConversationHistory(userId) {
    return this.conversationCache.get(userId) || [];
  }

  /**
   * Add message to conversation history
   * @param {string} userId - User ID
   * @param {Object} message - Message object {role, content}
   */
  addToConversationHistory(userId, message) {
    let history = this.conversationCache.get(userId) || [];
    history.push(message);
    
    // Keep only last N messages to avoid token limits
    if (history.length > this.maxConversationLength) {
      history = history.slice(-this.maxConversationLength);
    }
    
    this.conversationCache.set(userId, history);
  }

  /**
   * Clear conversation history for a user
   * @param {string} userId - User ID
   */
  clearConversationHistory(userId) {
    this.conversationCache.delete(userId);
  }

  /**
   * Check if AI service is available
   * @returns {boolean} True if AI is configured and ready
   */
  isAvailable() {
    return this.geminiService.isConfigured();
  }
}

// Export singleton instance
export const aiChatManager = new AIChatManager();

// Export classes for testing
export { GeminiService, AIChatManager };
