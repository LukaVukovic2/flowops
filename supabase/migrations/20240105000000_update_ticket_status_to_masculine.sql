-- Migration: Update ticket status values to masculine form
-- Description: Changes status values from feminine to masculine form
-- Nova -> Novi, Riješena -> Riješen, Zatvorena -> Zatvoren

-- First, temporarily drop the check constraint
ALTER TABLE tickets DROP CONSTRAINT IF EXISTS tickets_status_check;

-- Update existing ticket statuses from feminine to masculine
UPDATE tickets SET status = 'Novi' WHERE status = 'Nova';
UPDATE tickets SET status = 'Riješen' WHERE status = 'Riješena';
UPDATE tickets SET status = 'Zatvoren' WHERE status = 'Zatvorena';

-- Update ticket_history records
UPDATE ticket_history SET old_value = 'Novi' WHERE old_value = 'Nova';
UPDATE ticket_history SET new_value = 'Novi' WHERE new_value = 'Nova';
UPDATE ticket_history SET old_value = 'Riješen' WHERE old_value = 'Riješena';
UPDATE ticket_history SET new_value = 'Riješen' WHERE new_value = 'Riješena';
UPDATE ticket_history SET old_value = 'Zatvoren' WHERE old_value = 'Zatvorena';
UPDATE ticket_history SET new_value = 'Zatvoren' WHERE new_value = 'Zatvorena';

-- Re-add the check constraint with new masculine values
ALTER TABLE tickets ADD CONSTRAINT tickets_status_check 
  CHECK (status IN ('Novi', 'U radu', 'Na čekanju', 'Riješen', 'Zatvoren'));

-- Update the comment
COMMENT ON COLUMN tickets.status IS 'Ticket status: Novi, U radu, Na čekanju, Riješen, Zatvoren';
