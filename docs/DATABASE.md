# FlowOps Database Documentation

This document describes the complete database schema for the FlowOps IT Operations and Workflow Automation Platform.

## Database Technology

- **Platform:** Supabase (PostgreSQL)
- **Version:** PostgreSQL 14+
- **Region:** EU Central 1
- **Extensions Used:** uuid-ossp

## Schema Overview

The FlowOps database consists of **11 tables** organized into logical domains:

1. **Authentication & Users** (1 table)
2. **Ticket Management** (3 tables)
3. **Content Management** (2 tables)
4. **Asset Management** (1 table)
5. **Workflow Automation** (2 tables)
6. **Audit & Monitoring** (2 tables)

---

## Table Schemas

### 1. Users Table

**Purpose:** User authentication and role-based access control

**Table:** `users`

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PRIMARY KEY | Unique user identifier |
| email | VARCHAR(255) | UNIQUE, NOT NULL | User email (login credential) |
| password_hash | VARCHAR(255) | NOT NULL | Bcrypt hashed password (SALT_ROUNDS=12) |
| role | VARCHAR(50) | NOT NULL, CHECK | User role (see enum below) |
| first_name | VARCHAR(100) | | User first name |
| last_name | VARCHAR(100) | | User last name |
| is_active | BOOLEAN | DEFAULT true | Account active status |
| created_at | TIMESTAMP WITH TIME ZONE | DEFAULT now() | Account creation timestamp |
| updated_at | TIMESTAMP WITH TIME ZONE | DEFAULT now() | Last update timestamp |

**Role Enum Values:**
- `Posjetitelj` - Visitor (read-only public access)
- `Registrirani_Korisnik` - Registered User (can create tickets)
- `Tehničar` - Technician (can manage tickets and create announcements)
- `Administrator` - Administrator (full system access)

**Indexes:**
- `idx_users_email` on (email)
- `idx_users_role` on (role)
- `idx_users_is_active` on (is_active)

**Relationships:**
- Referenced by: tickets (creator_id, assignee_id), ticket_history, ticket_comments, announcements, workflow_rules, audit_logs

---

### 2. Tickets Table

**Purpose:** IT support ticket management

**Table:** `tickets`

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PRIMARY KEY | Unique ticket identifier |
| title | VARCHAR(255) | NOT NULL | Ticket title/subject |
| description | TEXT | NOT NULL | Detailed ticket description |
| status | VARCHAR(50) | NOT NULL, CHECK, DEFAULT 'Nova' | Ticket status (see enum) |
| priority | VARCHAR(50) | CHECK | Ticket priority (see enum) |
| creator_id | UUID | NOT NULL, FK → users(id) | User who created the ticket |
| assignee_id | UUID | FK → users(id) | Assigned technician |
| asset_id | UUID | FK → assets(id) | Related IT asset |
| created_at | TIMESTAMP WITH TIME ZONE | DEFAULT now() | Creation timestamp |
| updated_at | TIMESTAMP WITH TIME ZONE | DEFAULT now() | Last update timestamp |
| resolved_at | TIMESTAMP WITH TIME ZONE | | Resolution timestamp |
| closed_at | TIMESTAMP WITH TIME ZONE | | Closure timestamp |

**Status Enum Values:**
- `Nova` - New
- `U radu` - In Progress
- `Na čekanju` - On Hold
- `Riješena` - Resolved
- `Zatvorena` - Closed

**Priority Enum Values:**
- `Niska` - Low
- `Srednja` - Medium
- `Visoka` - High
- `Hitna` - Urgent

**Indexes:**
- `idx_tickets_status` on (status)
- `idx_tickets_creator_id` on (creator_id)
- `idx_tickets_assignee_id` on (assignee_id)
- `idx_tickets_asset_id` on (asset_id)
- `idx_tickets_created_at` on (created_at DESC)

**Relationships:**
- References: users (creator_id, assignee_id), assets (asset_id)
- Referenced by: ticket_history, ticket_comments

---

### 3. Ticket History Table

**Purpose:** Audit trail for all ticket changes

**Table:** `ticket_history`

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PRIMARY KEY | Unique history record identifier |
| ticket_id | UUID | NOT NULL, FK → tickets(id) | Reference to ticket |
| user_id | UUID | NOT NULL, FK → users(id) | User who made the change |
| action | VARCHAR(100) | NOT NULL | Action type (e.g., status_changed, assigned) |
| old_value | TEXT | | Previous value |
| new_value | TEXT | | New value |
| created_at | TIMESTAMP WITH TIME ZONE | DEFAULT now() | Change timestamp |

**Indexes:**
- `idx_ticket_history_ticket_id` on (ticket_id, created_at DESC)

**Relationships:**
- References: tickets (ticket_id), users (user_id)

---

### 4. Ticket Comments Table

**Purpose:** Comments and discussions on tickets

**Table:** `ticket_comments`

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PRIMARY KEY | Unique comment identifier |
| ticket_id | UUID | NOT NULL, FK → tickets(id) | Reference to ticket |
| author_id | UUID | NOT NULL, FK → users(id) | Comment author |
| content | TEXT | NOT NULL | Comment text |
| created_at | TIMESTAMP WITH TIME ZONE | DEFAULT now() | Creation timestamp |
| updated_at | TIMESTAMP WITH TIME ZONE | DEFAULT now() | Last edit timestamp |

**Indexes:**
- `idx_ticket_comments_ticket_id` on (ticket_id, created_at)

**Relationships:**
- References: tickets (ticket_id), users (author_id)

---

### 5. Announcement Categories Table

**Purpose:** Categories for organizing announcements

**Table:** `announcement_categories`

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PRIMARY KEY | Unique category identifier |
| name | VARCHAR(100) | UNIQUE, NOT NULL | Category name |
| description | TEXT | | Category description |
| color | VARCHAR(7) | | Hex color code for UI (e.g., #3B82F6) |
| created_at | TIMESTAMP WITH TIME ZONE | DEFAULT now() | Creation timestamp |

**Indexes:**
- `idx_announcement_categories_name` on (name)

**Relationships:**
- Referenced by: announcements (category_id)

---

### 6. Announcements Table

**Purpose:** IT announcements and news CMS

**Table:** `announcements`

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PRIMARY KEY | Unique announcement identifier |
| title | VARCHAR(255) | NOT NULL | Announcement title |
| content | TEXT | NOT NULL | Announcement content (can include HTML) |
| author_id | UUID | NOT NULL, FK → users(id) | Author (Tehničar or Administrator) |
| category_id | UUID | FK → announcement_categories(id) | Category |
| image_url | TEXT | | URL to announcement image |
| is_published | BOOLEAN | DEFAULT false | Publication status |
| published_at | TIMESTAMP WITH TIME ZONE | | Publication timestamp |
| created_at | TIMESTAMP WITH TIME ZONE | DEFAULT now() | Creation timestamp |
| updated_at | TIMESTAMP WITH TIME ZONE | DEFAULT now() | Last update timestamp |
| deleted_at | TIMESTAMP WITH TIME ZONE | | Soft delete timestamp |

**Indexes:**
- `idx_announcements_is_published` on (is_published)
- `idx_announcements_published_at` on (published_at DESC)
- `idx_announcements_author_id` on (author_id)
- `idx_announcements_category_id` on (category_id)

**Relationships:**
- References: users (author_id), announcement_categories (category_id)

**Features:**
- Soft delete support via deleted_at column
- Draft/published workflow via is_published flag
- Image upload support (max 10MB per requirement 3.5)

---

### 7. Assets Table

**Purpose:** IT asset inventory management

**Table:** `assets`

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PRIMARY KEY | Unique asset identifier |
| name | VARCHAR(255) | NOT NULL | Asset name or description |
| type | VARCHAR(50) | NOT NULL, CHECK | Asset type (see enum) |
| status | VARCHAR(50) | NOT NULL, CHECK | Asset status (see enum) |
| serial_number | VARCHAR(100) | | Serial number |
| model | VARCHAR(100) | | Model name/number |
| manufacturer | VARCHAR(100) | | Manufacturer/vendor |
| location | VARCHAR(255) | | Physical or logical location |
| purchase_date | DATE | | Purchase date |
| warranty_expiry | DATE | | Warranty expiration date |
| notes | TEXT | | Additional notes |
| created_at | TIMESTAMP WITH TIME ZONE | DEFAULT now() | Creation timestamp |
| updated_at | TIMESTAMP WITH TIME ZONE | DEFAULT now() | Last update timestamp |

**Type Enum Values:**
- `Hardware` - Physical hardware (servers, workstations)
- `Software` - Software licenses
- `Network` - Network equipment (routers, switches)
- `Peripheral` - Peripherals (printers, monitors)

**Status Enum Values:**
- `Active` - Currently in use
- `Inactive` - Not in use
- `Maintenance` - Under maintenance
- `Retired` - Decommissioned

**Indexes:**
- `idx_assets_type` on (type)
- `idx_assets_status` on (status)
- `idx_assets_location` on (location)

**Relationships:**
- Referenced by: tickets (asset_id)

---

### 8. Workflow Rules Table

**Purpose:** Workflow automation rule definitions

**Table:** `workflow_rules`

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PRIMARY KEY | Unique workflow rule identifier |
| name | VARCHAR(255) | NOT NULL | Rule name |
| description | TEXT | | Rule description |
| is_enabled | BOOLEAN | DEFAULT true | Rule active status |
| trigger_type | VARCHAR(100) | NOT NULL, CHECK | Trigger type (see enum) |
| trigger_config | JSONB | NOT NULL | Trigger-specific configuration |
| actions | JSONB | NOT NULL | Array of actions to execute |
| created_by | UUID | NOT NULL, FK → users(id) | User who created the rule |
| created_at | TIMESTAMP WITH TIME ZONE | DEFAULT now() | Creation timestamp |
| updated_at | TIMESTAMP WITH TIME ZONE | DEFAULT now() | Last update timestamp |

**Trigger Type Enum Values:**
- `ticket_created` - When a ticket is created
- `ticket_status_changed` - When ticket status changes
- `time_scheduled` - Scheduled/cron-based
- `external_status_changed` - When external service status changes

**Trigger Config Examples (JSONB):**
```json
// ticket_status_changed
{
  "fromStatus": "Nova",
  "toStatus": "U radu"
}

// time_scheduled
{
  "cronExpression": "0 9 * * MON",
  "timezone": "Europe/Zagreb"
}
```

**Actions Examples (JSONB):**
```json
[
  {
    "type": "send_notification",
    "config": {
      "recipients": ["tehničar"],
      "message": "Nova karta kreirana"
    }
  },
  {
    "type": "assign_technician",
    "config": {
      "strategy": "least_loaded"
    }
  }
]
```

**Indexes:**
- `idx_workflow_rules_enabled` on (is_enabled)
- `idx_workflow_rules_trigger` on (trigger_type)

**Relationships:**
- References: users (created_by)
- Referenced by: workflow_executions (workflow_rule_id)

---

### 9. Workflow Executions Table

**Purpose:** Workflow execution history and logging

**Table:** `workflow_executions`

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PRIMARY KEY | Unique execution identifier |
| workflow_rule_id | UUID | NOT NULL, FK → workflow_rules(id) | Reference to workflow rule |
| trigger_data | JSONB | | Data about what triggered execution |
| status | VARCHAR(50) | NOT NULL, CHECK | Execution status (see enum) |
| error_message | TEXT | | Error message if failed |
| executed_at | TIMESTAMP WITH TIME ZONE | DEFAULT now() | Execution timestamp |

**Status Enum Values:**
- `success` - All actions executed successfully
- `failure` - Execution failed
- `partial` - Some actions succeeded, some failed

**Indexes:**
- `idx_workflow_executions_rule` on (workflow_rule_id, executed_at DESC)
- `idx_workflow_executions_status` on (status)

**Relationships:**
- References: workflow_rules (workflow_rule_id)

---

### 10. Audit Logs Table

**Purpose:** Security auditing and activity logging

**Table:** `audit_logs`

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PRIMARY KEY | Unique audit log entry identifier |
| user_id | UUID | FK → users(id) | User who performed action (nullable) |
| action_type | VARCHAR(100) | NOT NULL | Action type (e.g., login, ticket_created) |
| resource_type | VARCHAR(100) | | Resource type affected |
| resource_id | UUID | | Resource identifier |
| details | JSONB | | Additional action details |
| ip_address | INET | | Client IP address |
| user_agent | TEXT | | Client user agent string |
| created_at | TIMESTAMP WITH TIME ZONE | DEFAULT now() | Action timestamp |

**Common Action Types:**
- `login`, `logout`, `login_failed`
- `ticket_created`, `ticket_updated`, `ticket_status_changed`
- `user_created`, `user_role_changed`, `user_deactivated`
- `announcement_published`, `workflow_executed`

**Indexes:**
- `idx_audit_logs_user` on (user_id, created_at DESC)
- `idx_audit_logs_action` on (action_type)
- `idx_audit_logs_resource` on (resource_type, resource_id)
- `idx_audit_logs_created_at` on (created_at DESC)

**Relationships:**
- References: users (user_id) - nullable for deleted users

---

### 11. External Service Status Table

**Purpose:** Cache for external service status (e.g., GitHub Status API)

**Table:** `external_service_status`

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PRIMARY KEY | Unique cache entry identifier |
| service_name | VARCHAR(100) | UNIQUE, NOT NULL | Service identifier |
| status | VARCHAR(50) | NOT NULL | Service status (e.g., operational, degraded, down) |
| status_data | JSONB | | Detailed status information |
| last_checked_at | TIMESTAMP WITH TIME ZONE | DEFAULT now() | Last check timestamp |
| cached_until | TIMESTAMP WITH TIME ZONE | NOT NULL | Cache expiry timestamp |

**Cache TTL:** 5 minutes (per requirement 7.4)

**Indexes:**
- `idx_external_service_cache` on (service_name, cached_until)

**Supported Services:**
- GitHub Status API (githubstatus.com)
- Extensible for other services

---

## Entity Relationship Diagram

### Visual ER Diagram (Mermaid)

```mermaid
erDiagram
    users ||--o{ tickets : "creates (creator_id)"
    users ||--o{ tickets : "assigned to (assignee_id)"
    users ||--o{ ticket_history : "modifies"
    users ||--o{ ticket_comments : "authors"
    users ||--o{ announcements : "authors"
    users ||--o{ workflow_rules : "creates"
    users ||--o{ audit_logs : "performs actions"
    
    tickets ||--o{ ticket_history : "has history"
    tickets ||--o{ ticket_comments : "has comments"
    assets ||--o{ tickets : "linked to"
    
    announcement_categories ||--o{ announcements : "categorizes"
    
    workflow_rules ||--o{ workflow_executions : "executes"
    
    users {
        uuid id PK
        varchar email UK
        varchar password_hash
        varchar role
        varchar first_name
        varchar last_name
        boolean is_active
        timestamp created_at
        timestamp updated_at
    }
    
    tickets {
        uuid id PK
        varchar title
        text description
        varchar status
        varchar priority
        uuid creator_id FK
        uuid assignee_id FK
        uuid asset_id FK
        timestamp created_at
        timestamp updated_at
        timestamp resolved_at
        timestamp closed_at
    }
    
    ticket_history {
        uuid id PK
        uuid ticket_id FK
        uuid user_id FK
        varchar action
        text old_value
        text new_value
        timestamp created_at
    }
    
    ticket_comments {
        uuid id PK
        uuid ticket_id FK
        uuid author_id FK
        text content
        timestamp created_at
        timestamp updated_at
    }
    
    announcement_categories {
        uuid id PK
        varchar name UK
        text description
        varchar color
        timestamp created_at
    }
    
    announcements {
        uuid id PK
        varchar title
        text content
        uuid author_id FK
        uuid category_id FK
        text image_url
        boolean is_published
        timestamp published_at
        timestamp created_at
        timestamp updated_at
        timestamp deleted_at
    }
    
    assets {
        uuid id PK
        varchar name
        varchar type
        varchar status
        varchar serial_number
        varchar model
        varchar manufacturer
        varchar location
        date purchase_date
        date warranty_expiry
        text notes
        timestamp created_at
        timestamp updated_at
    }
    
    workflow_rules {
        uuid id PK
        varchar name
        text description
        boolean is_enabled
        varchar trigger_type
        jsonb trigger_config
        jsonb actions
        uuid created_by FK
        timestamp created_at
        timestamp updated_at
    }
    
    workflow_executions {
        uuid id PK
        uuid workflow_rule_id FK
        jsonb trigger_data
        varchar status
        text error_message
        timestamp executed_at
    }
    
    audit_logs {
        uuid id PK
        uuid user_id FK
        varchar action_type
        varchar resource_type
        uuid resource_id
        jsonb details
        inet ip_address
        text user_agent
        timestamp created_at
    }
    
    external_service_status {
        uuid id PK
        varchar service_name UK
        varchar status
        jsonb status_data
        timestamp last_checked_at
        timestamp cached_until
    }
```

### Text-Based Relationship Summary

```
users
  ├─→ tickets (creator_id, assignee_id)
  ├─→ ticket_history (user_id)
  ├─→ ticket_comments (author_id)
  ├─→ announcements (author_id)
  ├─→ workflow_rules (created_by)
  └─→ audit_logs (user_id)

tickets
  ├─→ ticket_history (ticket_id)
  ├─→ ticket_comments (ticket_id)
  └─← assets (asset_id)

announcement_categories
  └─→ announcements (category_id)

workflow_rules
  └─→ workflow_executions (workflow_rule_id)
```

---

## Database Constraints Summary

### Primary Keys
- All tables use UUID primary keys
- Auto-generated via `uuid_generate_v4()`

### Foreign Keys
| From Table | Column | References | On Delete |
|------------|--------|------------|-----------|
| tickets | creator_id | users(id) | CASCADE |
| tickets | assignee_id | users(id) | SET NULL |
| tickets | asset_id | assets(id) | SET NULL |
| ticket_history | ticket_id | tickets(id) | CASCADE |
| ticket_history | user_id | users(id) | CASCADE |
| ticket_comments | ticket_id | tickets(id) | CASCADE |
| ticket_comments | author_id | users(id) | CASCADE |
| announcements | author_id | users(id) | CASCADE |
| announcements | category_id | announcement_categories(id) | SET NULL |
| workflow_rules | created_by | users(id) | CASCADE |
| workflow_executions | workflow_rule_id | workflow_rules(id) | CASCADE |
| audit_logs | user_id | users(id) | SET NULL |

### Check Constraints
- users.role: Valid role enum
- tickets.status: Valid status enum
- tickets.priority: Valid priority enum
- assets.type: Valid type enum
- assets.status: Valid status enum
- workflow_rules.trigger_type: Valid trigger type enum
- workflow_executions.status: Valid execution status enum

### Unique Constraints
- users.email
- announcement_categories.name
- external_service_status.service_name

---

## Indexes Summary

**Total Indexes:** 30+

**Performance Considerations:**
- All foreign keys are indexed
- Frequently filtered columns have indexes
- Timestamp columns have descending indexes for efficient ordering
- Composite indexes for common query patterns

---

## Triggers

### Automatic Updated_at Triggers
Tables with automatic `updated_at` maintenance:
- users
- tickets
- ticket_comments
- announcements
- workflow_rules
- assets

**Trigger Function:**
```sql
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = CURRENT_TIMESTAMP;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;
```

---

## Migration Files

All migrations are located in `supabase/migrations/`:

1. `20240101000000_create_users_table.sql`
2. `20240101000003_create_announcements_tables.sql`
3. `20240101000004_create_assets_table.sql`
4. `20240102000000_create_tickets_tables.sql`
5. `20240102000000_create_workflow_tables.sql`
6. `20240103000000_create_audit_logs_and_external_service_status_tables.sql`
7. `20240103000000_add_asset_fk_to_tickets.sql`

**Apply in this order** to respect dependencies.

---

## Security Considerations

### Password Storage
- Passwords stored as bcrypt hashes (SALT_ROUNDS=12)
- Never stored in plain text
- password_hash column size sufficient for bcrypt output

### Audit Trail
- All security-relevant actions logged to audit_logs
- IP address and user agent captured
- Immutable audit log (no updates/deletes)

### Soft Deletes
- Announcements support soft delete (deleted_at)
- User accounts can be deactivated (is_active)
- Preserves data integrity and audit trail

### Row Level Security (RLS)
- To be configured per application requirements
- Recommended policies:
  - Users can only read their own data
  - Tehničar can read all tickets
  - Administrator has full access
  - Public can read published announcements only

---

## Data Types Best Practices

### Timestamps
- All use `TIMESTAMP WITH TIME ZONE`
- Stored in UTC
- Formatted in Croatian locale (dd.MM.yyyy HH:mm) in frontend

### UUIDs
- v4 UUIDs for distributed system support
- Better for security (non-sequential)
- Better for replication and sharding

### JSONB
- Used for flexible configuration (workflows)
- Indexed and queryable
- Preferred over JSON for performance

### VARCHAR vs TEXT
- VARCHAR with length for constrained fields
- TEXT for unbounded content

---

## Performance Optimization

### Indexing Strategy
1. **Foreign keys:** All indexed for join performance
2. **Filter columns:** status, role, is_published, etc.
3. **Sort columns:** created_at with DESC for efficient pagination
4. **Composite indexes:** Where multiple columns commonly queried together

### Query Optimization
- Parameterized queries prevent SQL injection
- Select only needed columns
- Use LIMIT for pagination
- Use EXISTS instead of COUNT where appropriate

### Connection Pooling
- Backend configured with Supabase connection pooling
- Maximum connections managed by Supabase

---

## Backup and Maintenance

### Supabase Automated Backups
- Daily automated backups
- Point-in-time recovery (PITR)
- Managed by Supabase

### Recommended Maintenance
- Monitor slow queries via Supabase Dashboard
- Review audit_logs regularly
- Clean up old workflow_executions periodically
- Archive old tickets as needed

---

## Croatian Language Support

### Enum Values in Croatian
- All status values, roles, priorities use Croatian
- Examples: Nova, U radu, Riješena (ticket statuses)
- Consistent with requirement 12.1 (all UI in Croatian)

### Comments and Documentation
- Table and column comments in Croatian where appropriate
- Frontend displays all text in Croatian
- Date formatting: dd.MM.yyyy (Croatian format)

---

## Schema Version

- **Current Version:** 1.0
- **Last Updated:** 2024-01-03
- **Migration Count:** 7 files
- **Total Tables:** 11
- **Total Indexes:** 30+

---

## Additional Resources

- **Migration Guide:** See `backend/TASK_2_COMPLETE.md`
- **API Documentation:** See `docs/API.md`
- **External API Integration:** See `docs/EXTERNAL_API.md`
- **User Guide:** See `docs/USER_GUIDE.md`

---

## Database Connection

### Connection Details
- **URL:** From `SUPABASE_URL` environment variable
- **Service Key:** From `SUPABASE_SERVICE_KEY` environment variable
- **Backend Config:** `backend/src/config/database.js`

### Test Connection
```bash
cd backend
node test-connection.js
```

### Verify Schema
```bash
cd backend
node check-schema.js
```

---

## Quick Reference Table Summary

| Table Name | Purpose | Key Relationships | Row Estimate |
|------------|---------|-------------------|--------------|
| users | User accounts and authentication | Referenced by 6 other tables | ~50-500 |
| tickets | IT support tickets | Links to users, assets | ~1000-10000 |
| ticket_history | Ticket change audit trail | Child of tickets | ~5000-50000 |
| ticket_comments | Ticket discussions | Child of tickets | ~2000-20000 |
| announcement_categories | Content categories | Parent of announcements | ~5-20 |
| announcements | IT news and announcements | Links to users, categories | ~50-500 |
| assets | IT asset inventory | Linked from tickets | ~100-1000 |
| workflow_rules | Automation rules | Parent of executions | ~10-50 |
| workflow_executions | Workflow run history | Child of workflow_rules | ~1000-10000 |
| audit_logs | Security and activity logs | Links to users | ~10000-100000 |
| external_service_status | API status cache | Independent | ~5-20 |

---

## Database Statistics and Capacity Planning

### Current Schema Metrics
- **Total Tables:** 11
- **Total Columns:** ~90
- **Total Indexes:** 30+
- **Total Foreign Keys:** 12
- **Total Check Constraints:** 8
- **Total Triggers:** 6

### Storage Estimates (1 Year Operation)
- **users:** ~50 KB
- **tickets:** ~5-10 MB
- **ticket_history:** ~20-30 MB
- **ticket_comments:** ~10-15 MB
- **announcements:** ~5-10 MB
- **assets:** ~100 KB
- **workflow_rules:** ~50 KB
- **workflow_executions:** ~5-10 MB
- **audit_logs:** ~50-100 MB (largest table)
- **external_service_status:** ~10 KB

**Total Estimated Storage:** ~100-175 MB per year (excluding attachments/images)

### Scaling Considerations
- Partition audit_logs by month after 1M rows
- Archive old workflow_executions quarterly
- Index maintenance recommended quarterly
- Vacuum and analyze monthly

---

## Common Queries Reference

### User Management
```sql
-- Get all active users by role
SELECT id, email, first_name, last_name, role, created_at
FROM users
WHERE is_active = true
ORDER BY role, last_name;

-- Find user by email
SELECT id, email, role, is_active
FROM users
WHERE email = $1;
```

### Ticket Management
```sql
-- Get tickets by status with creator info
SELECT t.id, t.title, t.status, t.priority, t.created_at,
       u.first_name || ' ' || u.last_name AS creator_name
FROM tickets t
JOIN users u ON t.creator_id = u.id
WHERE t.status = $1
ORDER BY t.created_at DESC;

-- Get ticket with full history
SELECT t.*, 
       json_agg(json_build_object(
         'action', th.action,
         'user', u.first_name || ' ' || u.last_name,
         'created_at', th.created_at
       ) ORDER BY th.created_at) AS history
FROM tickets t
LEFT JOIN ticket_history th ON t.id = th.ticket_id
LEFT JOIN users u ON th.user_id = u.id
WHERE t.id = $1
GROUP BY t.id;
```

### Announcement Management
```sql
-- Get published announcements with category
SELECT a.id, a.title, a.published_at, a.image_url,
       ac.name AS category_name, ac.color AS category_color,
       u.first_name || ' ' || u.last_name AS author_name
FROM announcements a
JOIN users u ON a.author_id = u.id
LEFT JOIN announcement_categories ac ON a.category_id = ac.id
WHERE a.is_published = true
  AND a.deleted_at IS NULL
ORDER BY a.published_at DESC;
```

### Asset Management
```sql
-- Get assets with linked ticket count
SELECT a.id, a.name, a.type, a.status, a.location,
       COUNT(t.id) AS ticket_count
FROM assets a
LEFT JOIN tickets t ON a.id = t.asset_id
WHERE a.status = 'Active'
GROUP BY a.id
ORDER BY ticket_count DESC;
```

### Workflow Management
```sql
-- Get workflow execution summary
SELECT wr.id, wr.name, wr.trigger_type, wr.is_enabled,
       COUNT(we.id) AS total_executions,
       SUM(CASE WHEN we.status = 'success' THEN 1 ELSE 0 END) AS successful,
       SUM(CASE WHEN we.status = 'failure' THEN 1 ELSE 0 END) AS failed
FROM workflow_rules wr
LEFT JOIN workflow_executions we ON wr.id = we.workflow_rule_id
GROUP BY wr.id
ORDER BY wr.created_at DESC;
```

### Audit Logging
```sql
-- Get recent activity for a user
SELECT al.action_type, al.resource_type, al.created_at,
       al.details, al.ip_address
FROM audit_logs al
WHERE al.user_id = $1
ORDER BY al.created_at DESC
LIMIT 50;

-- Get security-relevant events
SELECT al.created_at, al.action_type, 
       u.email AS user_email, al.ip_address
FROM audit_logs al
LEFT JOIN users u ON al.user_id = u.id
WHERE al.action_type IN ('login_failed', 'user_role_changed', 'user_deactivated')
ORDER BY al.created_at DESC;
```

---

## Database Maintenance Tasks

### Daily
- ✅ Automated by Supabase: Backups
- ✅ Automated by Supabase: Health monitoring

### Weekly
- Review slow query logs in Supabase Dashboard
- Check workflow execution failures
- Monitor audit log growth

### Monthly
- Review and archive old workflow_executions (optional)
- Analyze table statistics
- Review index usage

### Quarterly
- Review and optimize indexes based on actual query patterns
- Consider partitioning audit_logs if > 1M rows
- Review and archive old tickets (status = 'Zatvorena')

---

## Troubleshooting Guide

### Issue: Slow Ticket Queries
**Solution:** Check indexes on tickets table
```sql
-- Verify indexes exist
SELECT indexname, indexdef 
FROM pg_indexes 
WHERE tablename = 'tickets';
```

### Issue: Workflow Executions Not Recording
**Solution:** Check foreign key constraint
```sql
-- Verify workflow_rule exists
SELECT id, name, is_enabled 
FROM workflow_rules 
WHERE id = $1;
```

### Issue: Audit Logs Growing Too Fast
**Solution:** Implement retention policy
```sql
-- Archive logs older than 90 days
DELETE FROM audit_logs 
WHERE created_at < NOW() - INTERVAL '90 days';
```

### Issue: Connection Pool Exhaustion
**Solution:** Check active connections in Supabase Dashboard
- Review backend connection handling
- Ensure proper connection closing
- Consider increasing pool size in Supabase settings

---

**Document Version:** 1.1  
**Last Updated:** January 2024  
**Status:** ✅ Production Ready  
**Compliance:** Requirements 18.2, 18.7 ✅
