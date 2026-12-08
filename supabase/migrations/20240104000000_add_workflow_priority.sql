-- Migration: Add priority field to workflow_rules
-- Description: Allows prioritization of overlapping workflow rules
-- Date: 2024-01-04

-- Add priority column to workflow_rules
ALTER TABLE workflow_rules 
ADD COLUMN priority INTEGER DEFAULT 100;

-- Create index for priority ordering
CREATE INDEX idx_workflow_rules_priority ON workflow_rules(priority DESC, created_at ASC);

-- Add comment
COMMENT ON COLUMN workflow_rules.priority IS 'Execution priority for overlapping rules (lower number = higher priority, default: 100)';

-- Update existing rules to have sequential priority based on creation date
-- (older rules get higher priority by default)
WITH ranked_rules AS (
  SELECT id, ROW_NUMBER() OVER (ORDER BY created_at ASC) * 10 as new_priority
  FROM workflow_rules
)
UPDATE workflow_rules
SET priority = ranked_rules.new_priority
FROM ranked_rules
WHERE workflow_rules.id = ranked_rules.id;
