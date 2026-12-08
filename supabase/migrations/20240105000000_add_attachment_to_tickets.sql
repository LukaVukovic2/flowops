-- Migration: Add attachment_url to tickets table
-- Description: Allow users to attach images when creating tickets
-- Date: 2024-01-05

-- Add attachment_url column to tickets table
ALTER TABLE tickets
ADD COLUMN attachment_url TEXT;

-- Add comment to new column
COMMENT ON COLUMN tickets.attachment_url IS 'URL to attached image or file for the ticket (optional)';
