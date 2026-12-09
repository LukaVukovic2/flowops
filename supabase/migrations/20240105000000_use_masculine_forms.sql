-- Migration: Convert status and priority values to masculine forms
-- Description: Change database constraints to use masculine grammatical forms
-- Date: 2024-01-05

-- First, update existing data to use masculine forms

-- Update priority values from feminine to masculine
UPDATE tickets SET priority = 'Niski' WHERE priority = 'Niska';
UPDATE tickets SET priority = 'Srednji' WHERE priority = 'Srednja';
UPDATE tickets SET priority = 'Visoki' WHERE priority = 'Visoka';
UPDATE tickets SET priority = 'Hitni' WHERE priority = 'Hitna';

-- Update status values from feminine to masculine
UPDATE tickets SET status = 'Riješen' WHERE status = 'Riješen';
UPDATE tickets SET status = 'Zatvoren' WHERE status = 'Zatvoren';
-- Note: 'Novi', 'U radu', 'Na čekanju' remain the same

-- Drop the old constraints
ALTER TABLE tickets DROP CONSTRAINT IF EXISTS tickets_status_check;
ALTER TABLE tickets DROP CONSTRAINT IF EXISTS tickets_priority_check;

-- Add new constraints with masculine forms
ALTER TABLE tickets ADD CONSTRAINT tickets_status_check 
  CHECK (status IN ('Novi', 'U radu', 'Na čekanju', 'Riješen', 'Zatvoren'));

ALTER TABLE tickets ADD CONSTRAINT tickets_priority_check 
  CHECK (priority IN ('Niski', 'Srednji', 'Visoki', 'Hitni'));

-- Update comments to reflect masculine forms
COMMENT ON COLUMN tickets.status IS 'Ticket status: Novi, U radu, Na čekanju, Riješen, Zatvoren';
COMMENT ON COLUMN tickets.priority IS 'Ticket priority: Niski, Srednji, Visoki, Hitni';
