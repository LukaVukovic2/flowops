# Task 33.2: Audit Log Viewing API and UI Implementation

## Summary

Implemented the audit log viewing API and UI for the FlowOps platform as specified in requirements 16.7, 16.8, and 16.9.

## Implementation Details

### Backend (Already Existed)

The backend audit logging infrastructure was already implemented in task 33.1:

1. **Audit Service** (`backend/src/services/audit.service.js`)
   - `getAuditLogs()` function with filtering support
   - Supports filtering by userId, actionType, resourceType, date range
   - Includes pagination support

2. **Audit Routes** (`backend/src/routes/audit.routes.js`)
   - `GET /api/v1/audit-logs` endpoint (Administrator only)
   - Query parameters: userId, actionType, resourceType, fromDate, toDate, page, limit
   - Already registered in app.js

3. **Database Schema** (audit_logs table)
   - Stores: id, user_id, action_type, resource_type, resource_id, details, ip_address, user_agent, created_at
   - Properly indexed for efficient querying

### Frontend Implementation

#### 1. Audit Service (`src/services/auditService.js`)

Created a new service to interact with the audit logs API:

```javascript
export const getAuditLogs = async (filters = {}) => {
  // Calls GET /api/v1/audit-logs with query parameters
  // Returns { logs: [], pagination: {...} }
}

export const getUsers = async () => {
  // Fetches user list for filter dropdown
  // Returns array of users
}
```

#### 2. Audit Logs Page (`src/pages/admin/AuditLogsPage.jsx`)

Implemented a complete audit logs viewing interface with the following features:

**Features:**
- **Collapsible Filter Panel** with options to filter by:
  - User (dropdown with all users)
  - Action Type (23 different action types)
  - Resource Type (user, ticket, announcement, asset, workflow_rule)
  - Date Range (from/to dates)
- **Audit Log Table** displaying:
  - Timestamp (formatted in Croatian locale)
  - User email (or "Sustav" for system actions)
  - Action type (with color-coded badges)
  - Resource type and ID
  - IP Address
  - Status (success/failure badge)
- **Pagination** for navigating through logs
- **Refresh Button** to reload current data
- **Loading States** with skeletons
- **Error Handling** with retry option
- **Empty State** when no logs are found
- **Summary Footer** showing "Showing X of Y total logs"

**Action Types Supported:**
- Authentication: login attempts, success, failed, registration
- User Management: role changes, activation, deactivation, password reset
- Tickets: creation, updates, status changes, assignment
- Announcements: creation, publishing
- Assets: creation, updates, deletion
- Workflows: creation, updates, toggle, deletion, execution success/failure

**UI Design:**
- Follows existing FlowOps design system
- Dark theme with neutral-800 background
- Color-coded badges for different action types:
  - Success actions: green badge
  - Failed/deleted actions: red badge
  - Changed/updated actions: yellow badge
  - Created/activated actions: blue badge
- Responsive table layout
- Croatian localization throughout

#### 3. Croatian Localization

Added audit-specific translations to `src/locales/hr.json`:

```json
"audit": {
  "title": "Logs aktivnosti",
  "log": "Log",
  "action": "Akcija",
  "resource": "Resurs",
  "user": "Korisnik",
  "timestamp": "Vrijeme",
  "details": "Detalji",
  "ipAddress": "IP adresa",
  "userAgent": "Korisnički agent",
  "noLogs": "Nema logova",
  "loadingLogs": "Učitavanje logova...",
  "loadError": "Greška pri učitavanju logova",
  "filterByAction": "Filtriraj po akciji",
  "filterByUser": "Filtriraj po korisniku",
  "filterByDate": "Filtriraj po datumu",
  "actions": {
    "login": "Prijava",
    "logout": "Odjava",
    "create": "Kreiranje",
    "update": "Ažuriranje",
    "delete": "Brisanje",
    "view": "Pregled",
    "roleChange": "Promjena uloge",
    "statusChange": "Promjena statusa"
  }
}
```

## Integration

The audit logs page is already integrated into the application:

1. **Route** configured in `src/App.jsx`:
   ```jsx
   <Route path="/admin/audit-logs" element={
     <RoleRoute allowedRoles="Administrator">
       <AuditLogsPage />
     </RoleRoute>
   } />
   ```

2. **Navigation** links in:
   - `src/components/layout/Sidebar.jsx`
   - `src/components/layout/MobileMenu.jsx`

3. **Access Control**: Only accessible to Administrator role

## Testing

The implementation follows the existing patterns in the codebase:
- Uses the same service structure as ticketService, userService, etc.
- Uses the same page structure as UserManagementPage
- Uses existing common components (Button, Badge, Select, Input, Pagination, LoadingSkeleton)
- Follows existing error handling patterns
- Uses existing notification context

## Requirements Coverage

✅ **Requirement 16.7**: "THE FLOWOPS_System SHALL allow Administrator to view Audit_Log entries"
   - Implemented full audit log viewing page accessible only to Administrator

✅ **Requirement 16.8**: "THE FLOWOPS_System SHALL allow filtering Audit_Log by date range, user, and action type"
   - Implemented comprehensive filter panel with:
     - User filter (dropdown)
     - Action type filter (23 action types)
     - Resource type filter
     - Date range filter (from/to)

✅ **Requirement 16.9**: "THE FLOWOPS_System SHALL display Audit_Log entries in reverse chronological order"
   - Table displays logs in reverse chronological order (newest first)
   - Backend query includes `.order('created_at', { ascending: false })`

## Files Created/Modified

### Created:
1. `src/services/auditService.js` - Frontend service for audit API calls

### Modified:
1. `src/pages/admin/AuditLogsPage.jsx` - Complete implementation (was placeholder)
2. `src/locales/hr.json` - Added audit section
3. `backend/src/routes/external.routes.js` - Fixed import (bug fix)

## Known Issues

1. **Backend Database Issue**: The backend server currently fails to start due to missing workflow_rules table in the database. This is unrelated to the audit logs implementation but prevents full end-to-end testing. The migrations need to be applied to the database.

2. **Recommendation**: Run database migrations before testing:
   ```bash
   cd backend
   node apply-migrations.js  # or appropriate migration command
   ```

## Next Steps

1. Apply database migrations to fix backend startup issue
2. Test the audit logs page with a running backend
3. Verify all filters work correctly
4. Verify pagination works correctly
5. Test with different user roles to ensure Administrator-only access

## Code Quality

- ✅ Follows existing code patterns and structure
- ✅ Uses TypeScript-style JSDoc comments
- ✅ Includes requirement references in comments
- ✅ Uses existing utility functions (formatDateTime)
- ✅ Properly handles loading and error states
- ✅ Implements proper pagination
- ✅ Uses Croatian localization throughout
- ✅ Follows existing styling conventions

## Screenshots/Demo

The page includes:
1. Header with page title and action buttons (Filter, Refresh)
2. Collapsible filter panel with 5 filter options
3. Audit log table with 6 columns
4. Pagination controls
5. Summary footer
6. Loading skeletons
7. Empty state message
8. Error state with retry button
