/**
 * Routes Index
 * Central export for all API routes
 */

export { default as authRoutes } from './auth.routes.js';
export { default as ticketRoutes } from './tickets.routes.js';
export { default as announcementRoutes } from './announcements.routes.js';
export { default as usersRoutes } from './users.routes.js';
export { default as dashboardRoutes } from './dashboard.routes.js';
export { default as assetsRoutes } from './assets.routes.js';
export { default as workflowRoutes } from './workflows.routes.js';
export { default as externalRoutes } from './ai.routes.js';
export { default as auditRoutes } from './audit.routes.js';
export { default as uploadRoutes } from './upload.routes.js';

// Additional routes will be imported here as they are created

export default {};
