/**
 * External API Configuration
 * Configuration for external service integrations
 */

import dotenv from 'dotenv';

dotenv.config();

export const externalConfig = {
  // Google Gemini API Configuration (FREE!)
  geminiApiKey: process.env.GEMINI_API_KEY || 'your-gemini-api-key-here',
  geminiModel: process.env.GEMINI_MODEL || 'gemini-3.5-flash',
  
  // Request settings
  requestTimeoutMs: 30000, // 30 seconds for AI responses
  
  // Rate limiting
  cacheExpiryMinutes: 5,
  userAgent: 'FlowOps-Platform'
};

export default externalConfig;
