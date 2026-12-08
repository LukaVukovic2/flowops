/**
 * Server Entry Point
 * Starts the Express server and initializes database connection
 */

import app from './app.js';
import { testConnection } from './config/database.js';
import logger from './utils/logger.js';
import workflowEngine from './workflow-engine/engine.js';
// import { externalServicePoller } from './services/externalServicePoller.js'; // Disabled - not needed for AI chatbot
import { initializeStorage } from './services/upload.service.js';

const PORT = process.env.PORT || 3000;

/**
 * Start server
 */
async function startServer() {
  try {
    // Test database connection
    logger.info('Testing database connection...');
    const dbConnected = await testConnection();
    
    if (!dbConnected) {
      logger.error('Failed to connect to database. Please check your configuration.');
      // Continue anyway in development, but warn
      if (process.env.NODE_ENV === 'production') {
        process.exit(1);
      }
    }
    
    // Initialize Supabase Storage bucket for uploads
    logger.info('Initializing storage bucket...');
    await initializeStorage();
    
    // Initialize workflow engine
    logger.info('Initializing workflow engine...');
    await workflowEngine.initialize();
    
    // External service poller disabled - AI chatbot doesn't require polling
    // If you need external service monitoring, uncomment the lines below:
    // logger.info('Starting external service poller...');
    // externalServicePoller.start();
    
    // Start Express server
    app.listen(PORT, () => {
      logger.info(`FlowOps Backend Server running on port ${PORT}`);
      logger.info(`Environment: ${process.env.NODE_ENV || 'development'}`);
      logger.info(`Health check: http://localhost:${PORT}/health`);
      logger.info(`API documentation: http://localhost:${PORT}/api/v1`);
    });
  } catch (error) {
    logger.error('Failed to start server:', { error: error.message });
    process.exit(1);
  }
}

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  logger.error('Uncaught Exception:', { error: error.message, stack: error.stack });
  process.exit(1);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
  logger.error('Unhandled Rejection:', { reason, promise });
  process.exit(1);
});

// Handle SIGTERM
process.on('SIGTERM', () => {
  logger.info('SIGTERM received. Shutting down gracefully...');
  // externalServicePoller.stop(); // Disabled
  workflowEngine.shutdown();
  process.exit(0);
});

// Handle SIGINT (Ctrl+C)
process.on('SIGINT', () => {
  logger.info('SIGINT received. Shutting down gracefully...');
  // externalServicePoller.stop(); // Disabled
  workflowEngine.shutdown();
  process.exit(0);
});

// Start the server
startServer();
