/**
 * Dashboard Service
 * Business logic for dashboard statistics and activity
 * Requirements: 6.1, 6.2, 6.8, 6.9
 * Performance optimizations: Requirement 36.2
 */

import supabase from '../config/database.js';
import cache, { cachedQuery, invalidatePattern } from '../utils/cache.js';

// Cache configuration
const CACHE_TTL = 30000; // 30 seconds in milliseconds

/**
 * Generate cache key for user-specific dashboard data
 */
function getDashboardCacheKey(userId, role) {
  return `dashboard:stats:${userId}:${role}`;
}

/**
 * Get ticket statistics by status
 * @param {string} userId - User ID for filtering
 * @param {string} role - User role for filtering
 * @returns {Promise<Object>} Ticket counts by status
 */
async function getTicketStats(userId, role) {
  // Optimized: Select only the status column for counting to reduce data transfer
  let query = supabase
    .from('tickets')
    .select('status', { count: 'exact', head: false });

  // Apply role-based filtering
  // Requirement 6.8: Posjetitelj sees nothing
  // Requirement 6.9: Registrirani_Korisnik sees own tickets only
  if (role === 'Posjetitelj') {
    // Posjetitelj should not see any tickets
    return {
      total: 0,
      byStatus: {
        'Novo': 0,
        'U radu': 0,
        'Na čekanju': 0,
        'Riješeno': 0,
        'Zatvoreno': 0
      }
    };
  } else if (role === 'Registrirani_Korisnik') {
    // Only own tickets
    query = query.eq('creator_id', userId);
  } else if (role === 'Tehničar') {
    // Assigned tickets only
    query = query.eq('assignee_id', userId);
  }
  // Administrator sees all tickets (no filter)

  const { data, error } = await query;

  if (error) {
    console.error('Error fetching ticket stats:', error);
    throw new Error('Failed to fetch ticket statistics');
  }

  // Count tickets by status
  const byStatus = {
    'Novo': 0,
    'U radu': 0,
    'Na čekanju': 0,
    'Riješeno': 0,
    'Zatvoreno': 0
  };

  data.forEach(ticket => {
    if (byStatus[ticket.status] !== undefined) {
      byStatus[ticket.status]++;
    }
  });

  const total = data.length;

  return { total, byStatus };
}

/**
 * Get announcement statistics
 * @param {string} role - User role for filtering
 * @returns {Promise<Object>} Announcement counts
 */
async function getAnnouncementStats(role) {
  // Requirement 6.8, 6.9: All roles can see published announcements
  // Tehničar and Administrator can see unpublished counts as well
  
  // Optimized: Use count query with head: true to avoid fetching data
  let totalQuery = supabase
    .from('announcements')
    .select('*', { count: 'exact', head: true })
    .is('deleted_at', null);

  let publishedQuery = supabase
    .from('announcements')
    .select('*', { count: 'exact', head: true })
    .eq('is_published', true)
    .is('deleted_at', null);

  const [totalResult, publishedResult] = await Promise.all([
    totalQuery,
    publishedQuery
  ]);

  if (totalResult.error || publishedResult.error) {
    console.error('Error fetching announcement stats:', totalResult.error || publishedResult.error);
    throw new Error('Failed to fetch announcement statistics');
  }

  // Posjetitelj and Registrirani_Korisnik should only see published count
  if (role === 'Posjetitelj' || role === 'Registrirani_Korisnik') {
    return {
      total: publishedResult.count,
      published: publishedResult.count
    };
  }

  // Tehničar and Administrator see both
  return {
    total: totalResult.count,
    published: publishedResult.count
  };
}

/**
 * Get asset statistics by status
 * @param {string} role - User role for filtering
 * @returns {Promise<Object>} Asset counts by status
 */
async function getAssetStats(role) {
  // Requirements 6.8, 6.9: Only Tehničar and Administrator see assets
  if (role === 'Posjetitelj' || role === 'Registrirani_Korisnik') {
    return null; // Don't include assets for these roles
  }

  // Check if assets table exists, return null if not (assets not implemented yet)
  try {
    // Optimized: Select only the status column for counting to reduce data transfer
    const { data, error } = await supabase
      .from('assets')
      .select('status', { count: 'exact', head: false });

    if (error) {
      // If table doesn't exist or other error, return null
      console.warn('Assets table not accessible:', error.message);
      return null;
    }

    // Count assets by status
    const byStatus = {
      'Active': 0,
      'Inactive': 0,
      'Maintenance': 0,
      'Retired': 0
    };

    data.forEach(asset => {
      if (byStatus[asset.status] !== undefined) {
        byStatus[asset.status]++;
      }
    });

    const total = data.length;

    return { total, byStatus };
  } catch (error) {
    console.warn('Error fetching asset stats:', error);
    return null;
  }
}

/**
 * Get average resolution time for resolved tickets (in hours)
 * Only for Administrator role
 * @returns {Promise<number|null>} Average resolution time in hours
 */
async function getAverageResolutionTime() {
  try {
    // Get all resolved tickets with created_at and updated_at
    const { data, error } = await supabase
      .from('tickets')
      .select('created_at, updated_at')
      .eq('status', 'Riješeno');

    if (error) {
      console.warn('Error fetching resolved tickets:', error);
      return null;
    }

    if (!data || data.length === 0) {
      return 0; // No resolved tickets yet
    }

    // Calculate resolution time for each ticket
    let totalHours = 0;
    let count = 0;

    data.forEach(ticket => {
      if (ticket.created_at && ticket.updated_at) {
        const createdAt = new Date(ticket.created_at);
        const resolvedAt = new Date(ticket.updated_at);
        const hours = (resolvedAt - createdAt) / (1000 * 60 * 60); // Convert ms to hours
        
        if (hours >= 0) { // Only count valid times
          totalHours += hours;
          count++;
        }
      }
    });

    if (count === 0) return 0;

    return Math.round(totalHours / count * 10) / 10; // Round to 1 decimal place
  } catch (error) {
    console.warn('Error calculating average resolution time:', error);
    return null;
  }
}

/**
 * Get technician workload statistics
 * Only for Administrator role
 * @returns {Promise<Array>} Array of technician workload data
 */
async function getTechnicianWorkload() {
  try {
    // Get all technicians
    const { data: technicians, error: techError } = await supabase
      .from('users')
      .select('id, first_name, last_name, email')
      .eq('role', 'Tehničar')
      .eq('is_active', true);

    if (techError) {
      console.warn('Error fetching technicians:', techError);
      return [];
    }

    if (!technicians || technicians.length === 0) {
      return [];
    }

    // For each technician, count their active tickets
    const workloadPromises = technicians.map(async (tech) => {
      const { count, error } = await supabase
        .from('tickets')
        .select('*', { count: 'exact', head: true })
        .eq('assignee_id', tech.id)
        .in('status', ['Novo', 'U radu', 'Na čekanju']); // Active tickets only

      if (error) {
        console.warn(`Error counting tickets for technician ${tech.id}:`, error);
        return {
          id: tech.id,
          name: `${tech.first_name} ${tech.last_name}`,
          email: tech.email,
          activeTickets: 0
        };
      }

      return {
        id: tech.id,
        name: `${tech.first_name} ${tech.last_name}`,
        email: tech.email,
        activeTickets: count || 0
      };
    });

    const workloadData = await Promise.all(workloadPromises);
    
    // Sort by active tickets descending
    return workloadData.sort((a, b) => b.activeTickets - a.activeTickets);
  } catch (error) {
    console.warn('Error calculating technician workload:', error);
    return [];
  }
}

/**
 * Get dashboard statistics
 * Requirement 6.1: Display statistics appropriate to user role
 * Requirement 6.2: Display real-time ticket counts by status
 * Requirement 6.8: Different content based on role
 * Requirement 6.9: Posjetitelj sees only public information
 * Performance: Cache results for 30 seconds per user/role
 * 
 * @param {string} userId - User ID
 * @param {string} role - User role
 * @returns {Promise<Object>} Dashboard statistics
 */
export async function getDashboardStatistics(userId, role) {
  const cacheKey = getDashboardCacheKey(userId, role);
  
  // Use cached query helper for automatic caching
  return cachedQuery(cacheKey, async () => {
    // Determine what data to fetch based on role
    const promises = [
      getTicketStats(userId, role),
      getAnnouncementStats(role),
      getAssetStats(role)
    ];

    // Add admin-only metrics
    if (role === 'Administrator') {
      promises.push(getAverageResolutionTime());
      promises.push(getTechnicianWorkload());
    }

    // Fetch fresh statistics - use Promise.all for parallel execution
    const results = await Promise.all(promises);
    
    const [ticketStats, announcementStats, assetStats, ...adminMetrics] = results;

    const stats = {
      tickets: ticketStats,
      announcements: announcementStats
    };

    // Only include assets for Tehničar and Administrator
    if (assetStats !== null) {
      stats.assets = assetStats;
    }

    // Include admin-only metrics
    if (role === 'Administrator') {
      const [avgResolutionTime, technicianWorkload] = adminMetrics;
      
      if (avgResolutionTime !== null) {
        stats.averageResolutionTime = avgResolutionTime;
      }
      
      if (technicianWorkload && technicianWorkload.length > 0) {
        stats.technicianWorkload = technicianWorkload;
      }
    }

    return stats;
  }, CACHE_TTL);
}

/**
 * Invalidate dashboard cache for a specific user
 * Call this when user-specific data changes (e.g., new ticket created)
 * @param {string} userId - User ID
 * @param {string} role - User role
 */
export function invalidateDashboardCache(userId, role) {
  if (userId && role) {
    const cacheKey = getDashboardCacheKey(userId, role);
    cache.delete(cacheKey);
  } else {
    // Invalidate all dashboard caches
    invalidatePattern('dashboard:stats:');
  }
}

/**
 * Get recent activity (tickets and announcements)
 * Performance: Fetches both queries in parallel using Promise.all
 * @param {string} userId - User ID
 * @param {string} role - User role
 * @param {number} limit - Number of items to return
 * @returns {Promise<Object>} Recent activity
 */
export async function getRecentActivity(userId, role, limit = 10) {
  // Optimized: Select only necessary columns to reduce data transfer
  let ticketQuery = supabase
    .from('tickets')
    .select(`
      id,
      title,
      status,
      created_at,
      updated_at,
      creator:users!tickets_creator_id_fkey(first_name, last_name)
    `)
    .order('updated_at', { ascending: false })
    .limit(limit);

  // Apply role-based filtering
  if (role === 'Posjetitelj') {
    // No tickets for Posjetitelj
    ticketQuery = ticketQuery.eq('id', '00000000-0000-0000-0000-000000000000'); // Impossible match
  } else if (role === 'Registrirani_Korisnik') {
    ticketQuery = ticketQuery.eq('creator_id', userId);
  } else if (role === 'Tehničar') {
    ticketQuery = ticketQuery.eq('assignee_id', userId);
  }

  // Get recent published announcements (all roles)
  const announcementQuery = supabase
    .from('announcements')
    .select(`
      id,
      title,
      published_at,
      author:users!announcements_author_id_fkey(first_name, last_name)
    `)
    .eq('is_published', true)
    .is('deleted_at', null)
    .order('published_at', { ascending: false })
    .limit(limit);

  const [ticketsResult, announcementsResult] = await Promise.all([
    ticketQuery,
    announcementQuery
  ]);

  if (ticketsResult.error) {
    console.error('Error fetching recent tickets:', ticketsResult.error);
  }

  if (announcementsResult.error) {
    console.error('Error fetching recent announcements:', announcementsResult.error);
  }

  return {
    recentTickets: ticketsResult.data || [],
    recentAnnouncements: announcementsResult.data || []
  };
}
