/**
 * Ticket Model
 * Data access layer for ticket management
 * Requirements: 2.1, 2.6, 2.7
 * Performance optimizations: Requirement 36.2
 */

import supabase, { batchQueries, timedQuery } from '../config/database.js';

/**
 * Create a new ticket
 * @param {Object} ticketData - Ticket information
 * @param {string} ticketData.title - Ticket title
 * @param {string} ticketData.description - Ticket description
 * @param {string} ticketData.priority - Ticket priority (optional)
 * @param {string} ticketData.creatorId - User ID of the creator
 * @param {string} ticketData.assigneeId - User ID of assignee (optional)
 * @param {string} ticketData.assetId - Asset ID (optional)
 * @returns {Promise<Object>} Created ticket
 */
export async function createTicket(ticketData) {
  const { title, description, priority, creatorId, assigneeId, assetId, attachmentUrl } = ticketData;

  // Ensure all timestamps are in UTC (Supabase handles this by default with TIMESTAMP WITH TIME ZONE)
  const { data, error } = await supabase
    .from('tickets')
    .insert([
      {
        title,
        description,
        status: 'Novo', // Auto-assign status "Novo" (neuter form) as per database constraint
        priority: priority || null,
        creator_id: creatorId,
        assignee_id: assigneeId || null,
        asset_id: assetId || null,
        attachment_url: attachmentUrl || null,
      },
    ])
    .select(`
      id, title, description, status, priority, 
      creator_id, assignee_id, asset_id, attachment_url,
      created_at, updated_at, resolved_at, closed_at,
      creator:users!tickets_creator_id_fkey(id, email, first_name, last_name, role),
      assignee:users!tickets_assignee_id_fkey(id, email, first_name, last_name, role)
    `)
    .single();

  if (error) {
    throw new Error(`Failed to create ticket: ${error.message}`);
  }

  return data;
}

/**
 * Get ticket by ID
 * Performance optimized: Uses timedQuery for monitoring
 * @param {string} ticketId - Ticket UUID
 * @returns {Promise<Object|null>} Ticket or null if not found
 */
export async function getTicketById(ticketId) {
  return timedQuery('getTicketById', async () => {
    // Optimized: Select only necessary columns to reduce data transfer
    const { data, error } = await supabase
      .from('tickets')
      .select(
        `
      id, title, description, status, priority, 
      creator_id, assignee_id, asset_id, attachment_url,
      created_at, updated_at, resolved_at, closed_at,
      creator:users!tickets_creator_id_fkey(id, email, first_name, last_name, role),
      assignee:users!tickets_assignee_id_fkey(id, email, first_name, last_name, role)
    `
      )
      .eq('id', ticketId)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        // No rows returned
        return null;
      }
      throw new Error(`Failed to get ticket: ${error.message}`);
    }

    return data;
  });
}

/**
 * Get tickets with filtering and pagination
 * Performance optimized: Uses parallel queries and selective column fetching
 * @param {Object} filters - Filter parameters
 * @param {string} filters.status - Filter by status (optional)
 * @param {Array<string>} filters.statuses - Filter by multiple statuses (optional)
 * @param {Array<string>} filters.excludeStatuses - Exclude certain statuses (optional)
 * @param {string} filters.creatorId - Filter by creator (optional)
 * @param {string} filters.assigneeId - Filter by assignee (optional)
 * @param {string} filters.fromDate - Filter by creation date from (optional)
 * @param {string} filters.toDate - Filter by creation date to (optional)
 * @param {number} filters.page - Page number (default: 1)
 * @param {number} filters.limit - Items per page (default: 20)
 * @returns {Promise<Object>} Paginated tickets
 */
export async function getTickets(filters = {}) {
  const {
    status,
    statuses,
    excludeStatuses,
    creatorId,
    assigneeId,
    fromDate,
    toDate,
    page = 1,
    limit = 20,
  } = filters;

  return timedQuery('getTickets', async () => {
    // Optimized: Select only necessary columns to reduce data transfer
    let query = supabase
      .from('tickets')
      .select(
        `
      id, title, description, status, priority, 
      creator_id, assignee_id, asset_id, attachment_url,
      created_at, updated_at, resolved_at, closed_at,
      creator:users!tickets_creator_id_fkey(id, email, first_name, last_name, role),
      assignee:users!tickets_assignee_id_fkey(id, email, first_name, last_name, role)
    `,
        { count: 'exact' }
      );

    // Apply filters
    if (status) {
      query = query.eq('status', status);
    }
    
    // Filter by multiple statuses (OR condition)
    if (statuses && statuses.length > 0) {
      query = query.in('status', statuses);
    }
    
    // Exclude certain statuses (NOT IN condition)
    if (excludeStatuses && excludeStatuses.length > 0) {
      query = query.not('status', 'in', `(${excludeStatuses.map(s => `"${s}"`).join(',')})`);
    }
    
    if (creatorId) {
      query = query.eq('creator_id', creatorId);
    }
    if (assigneeId) {
      // Support filtering for unassigned tickets
      if (assigneeId === 'unassigned' || assigneeId === 'null') {
        query = query.is('assignee_id', null);
      } else {
        query = query.eq('assignee_id', assigneeId);
      }
    }
    if (fromDate) {
      query = query.gte('created_at', fromDate);
    }
    if (toDate) {
      query = query.lte('created_at', toDate);
    }

    // Apply pagination
    const offset = (page - 1) * limit;
    query = query.order('created_at', { ascending: false }).range(offset, offset + limit - 1);

    const { data, error, count } = await query;

    if (error) {
      throw new Error(`Failed to get tickets: ${error.message}`);
    }

    return {
      tickets: data,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: count,
        totalPages: Math.ceil(count / limit),
      },
    };
  });
}

/**
 * Update ticket
 * @param {string} ticketId - Ticket UUID
 * @param {Object} updates - Fields to update
 * @returns {Promise<Object>} Updated ticket
 */
export async function updateTicket(ticketId, updates) {
  // Extract allowed fields for update
  const allowedFields = ['title', 'description', 'priority', 'assignee_id', 'asset_id'];
  const updateData = {};

  for (const field of allowedFields) {
    if (updates[field] !== undefined) {
      updateData[field] = updates[field];
    }
  }

  // updated_at is automatically handled by the trigger
  const { data, error } = await supabase
    .from('tickets')
    .update(updateData)
    .eq('id', ticketId)
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to update ticket: ${error.message}`);
  }

  return data;
}

/**
 * Update ticket status
 * @param {string} ticketId - Ticket UUID
 * @param {string} status - New status
 * @param {string} userId - User making the change
 * @returns {Promise<Object>} Updated ticket
 */
export async function updateTicketStatus(ticketId, status, userId) {
  const validStatuses = ['Novo', 'U radu', 'Na čekanju', 'Riješeno', 'Zatvoreno'];
  if (!validStatuses.includes(status)) {
    throw new Error(`Invalid status: ${status}`);
  }

  const updateData = { status };

  // Set resolved_at when status changes to "Riješeno"
  if (status === 'Riješeno') {
    updateData.resolved_at = new Date().toISOString();
  }

  // Set closed_at when status changes to "Zatvoreno"
  if (status === 'Zatvoreno') {
    updateData.closed_at = new Date().toISOString();
  }

  const { data, error } = await supabase
    .from('tickets')
    .update(updateData)
    .eq('id', ticketId)
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to update ticket status: ${error.message}`);
  }

  return data;
}

/**
 * Delete ticket (soft delete in future, hard delete for now)
 * @param {string} ticketId - Ticket UUID
 * @returns {Promise<boolean>} Success status
 */
export async function deleteTicket(ticketId) {
  const { error } = await supabase.from('tickets').delete().eq('id', ticketId);

  if (error) {
    throw new Error(`Failed to delete ticket: ${error.message}`);
  }

  return true;
}

/**
 * Get tickets linked to a specific asset
 * @param {string} assetId - Asset UUID
 * @param {Object} options - Pagination options
 * @param {number} options.page - Page number (default: 1)
 * @param {number} options.limit - Items per page (default: 20)
 * @returns {Promise<Object>} Paginated tickets linked to the asset
 */
export async function getTicketsByAssetId(assetId, options = {}) {
  const { page = 1, limit = 20 } = options;

  // Optimized: Select only necessary columns to reduce data transfer
  let query = supabase
    .from('tickets')
    .select(
      `
      id, title, description, status, priority, 
      creator_id, assignee_id, asset_id, attachment_url,
      created_at, updated_at, resolved_at, closed_at,
      creator:users!tickets_creator_id_fkey(id, email, first_name, last_name, role),
      assignee:users!tickets_assignee_id_fkey(id, email, first_name, last_name, role)
    `,
      { count: 'exact' }
    )
    .eq('asset_id', assetId);

  // Apply pagination
  const offset = (page - 1) * limit;
  query = query.order('created_at', { ascending: false }).range(offset, offset + limit - 1);

  const { data, error, count } = await query;

  if (error) {
    throw new Error(`Failed to get tickets for asset: ${error.message}`);
  }

  return {
    tickets: data,
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      total: count,
      totalPages: Math.ceil(count / limit),
    },
  };
}
