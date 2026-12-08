/**
 * Dashboard Controller
 * Handles dashboard statistics and recent activity endpoints
 * Requirements: 6.1, 6.2, 6.8, 6.9
 */

import * as DashboardService from '../services/dashboard.service.js';

/**
 * Get dashboard statistics
 * GET /api/v1/dashboard/stats
 * 
 * Returns statistics filtered by user role:
 * - Posjetitelj: Only public data
 * - Registrirani_Korisnik: Own tickets + published announcements
 * - Tehničar: Assigned tickets + announcement counts
 * - Administrator: Full statistics including all tickets and assets
 * 
 * Requirements: 6.1, 6.2, 6.8, 6.9
 */
export async function getDashboardStats(req, res) {
  try {
    const { userId, role } = req.user;
    
    console.log('[Dashboard] Getting stats for user:', { userId, role });

    // Get statistics based on user role
    const stats = await DashboardService.getDashboardStatistics(userId, role);
    
    console.log('[Dashboard] Stats fetched successfully');

    res.status(200).json(stats);
  } catch (error) {
    console.error('[Dashboard] ERROR getting dashboard statistics:', {
      message: error.message,
      stack: error.stack,
      userId: req.user?.userId,
      role: req.user?.role
    });
    res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Greška prilikom dohvaćanja statistike',
        details: error.message
      }
    });
  }
}

/**
 * Get recent dashboard activity
 * GET /api/v1/dashboard/recent-activity
 * 
 * Returns recent ticket changes and announcements filtered by user role
 */
export async function getRecentActivity(req, res) {
  try {
    const { userId, role } = req.user;
    const limit = parseInt(req.query.limit) || 10;
    
    console.log('[Dashboard] Getting recent activity for user:', { userId, role, limit });

    const activity = await DashboardService.getRecentActivity(userId, role, limit);
    
    console.log('[Dashboard] Recent activity fetched successfully');

    res.status(200).json(activity);
  } catch (error) {
    console.error('[Dashboard] ERROR getting recent activity:', {
      message: error.message,
      stack: error.stack,
      userId: req.user?.userId,
      role: req.user?.role
    });
    res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Greška prilikom dohvaćanja nedavne aktivnosti',
        details: error.message
      }
    });
  }
}
