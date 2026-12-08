-- Migration: Update ticket priorities to correct grammatical gender (masculine)
-- Requirement: Correct Croatian grammar - priorities must match "tiket" (masculine)
-- Changes: Niska -> Niski, Srednja -> Srednji, Visoka -> Visoki, Hitna -> Hitni

-- Update existing tickets with new priority values
UPDATE tickets
SET priority = CASE priority
  WHEN 'Niska' THEN 'Niski'
  WHEN 'Srednja' THEN 'Srednji'
  WHEN 'Visoka' THEN 'Visoki'
  WHEN 'Hitna' THEN 'Hitni'
  ELSE priority
END
WHERE priority IN ('Niska', 'Srednja', 'Visoka', 'Hitna');

-- Update ticket_history records with old priority values
UPDATE ticket_history
SET old_value = CASE old_value
  WHEN 'Niska' THEN 'Niski'
  WHEN 'Srednja' THEN 'Srednji'
  WHEN 'Visoka' THEN 'Visoki'
  WHEN 'Hitna' THEN 'Hitni'
  ELSE old_value
END
WHERE field_name = 'priority' 
  AND old_value IN ('Niska', 'Srednja', 'Visoka', 'Hitna');

UPDATE ticket_history
SET new_value = CASE new_value
  WHEN 'Niska' THEN 'Niski'
  WHEN 'Srednja' THEN 'Srednji'
  WHEN 'Visoka' THEN 'Visoki'
  WHEN 'Hitna' THEN 'Hitni'
  ELSE new_value
END
WHERE field_name = 'priority' 
  AND new_value IN ('Niska', 'Srednja', 'Visoka', 'Hitna');

-- Note: Workflow configurations are stored as JSONB and will be handled by application logic
-- New workflows will use the corrected priority values automatically
