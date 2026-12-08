-- Migration: Add assigned_to column to assets table
-- Description: Allow assets to be assigned to specific users for equipment tracking
-- Requirements: Asset assignment feature

-- Add assigned_to column to assets table
ALTER TABLE assets
ADD COLUMN assigned_to UUID REFERENCES users(id) ON DELETE SET NULL;

-- Create index for efficient queries by assigned user
CREATE INDEX idx_assets_assigned_to ON assets(assigned_to);

-- Add comment to new column
COMMENT ON COLUMN assets.assigned_to IS 'User ID of the person this asset is assigned to (nullable, set to NULL if user is deleted)';
