/**
 * Fix status values from "Novo" to "Novi" (neuter to masculine)
 * Run with: node fix-status-to-masculine.js
 */

import supabase from './src/config/database.js';
import dotenv from 'dotenv';

dotenv.config();

async function main() {
  console.log('🔧 Fixing status values from neuter to masculine...\n');

  try {
    // First, check what values exist
    console.log('1. Checking current status values...');
    const { data: tickets, error: fetchError } = await supabase
      .from('tickets')
      .select('id, status, priority');
    
    if (fetchError) {
      throw new Error(`Failed to fetch tickets: ${fetchError.message}`);
    }

    console.log(`   Found ${tickets.length} tickets`);
    
    // Count status values
    const statusCounts = {};
    tickets.forEach(t => {
      statusCounts[t.status] = (statusCounts[t.status] || 0) + 1;
    });
    
    console.log('   Status distribution:');
    Object.entries(statusCounts).forEach(([status, count]) => {
      console.log(`     "${status}": ${count} tickets`);
    });

    // Update "Novo" to "Novi"
    console.log('\n2. Updating "Novo" → "Novi"...');
    const { error: updateError } = await supabase
      .from('tickets')
      .update({ status: 'Novi' })
      .eq('status', 'Novo');
    
    if (updateError) {
      throw new Error(`Failed to update: ${updateError.message}`);
    }
    console.log('   ✅ Updated all "Novo" tickets to "Novi"');

    console.log('\n3. ⚠️  IMPORTANT: Run this SQL in Supabase SQL Editor:');
    console.log('   https://kknwkvtdxdgblpyjbmud.supabase.co/project/_/sql\n');
    console.log('```sql');
    console.log('-- Drop old constraints');
    console.log('ALTER TABLE tickets DROP CONSTRAINT IF EXISTS tickets_status_check;');
    console.log('ALTER TABLE tickets DROP CONSTRAINT IF EXISTS tickets_priority_check;');
    console.log('');
    console.log('-- Add new constraints with masculine forms');
    console.log('ALTER TABLE tickets ADD CONSTRAINT tickets_status_check');
    console.log("  CHECK (status IN ('Novi', 'U radu', 'Na čekanju', 'Riješen', 'Zatvoren'));");
    console.log('');
    console.log('ALTER TABLE tickets ADD CONSTRAINT tickets_priority_check');
    console.log("  CHECK (priority IN ('Niski', 'Srednji', 'Visoki', 'Hitni'));");
    console.log('');
    console.log('-- Update comments');
    console.log("COMMENT ON COLUMN tickets.status IS 'Ticket status: Novi, U radu, Na čekanju, Riješen, Zatvoren';");
    console.log("COMMENT ON COLUMN tickets.priority IS 'Ticket priority: Niski, Srednji, Visoki, Hitni';");
    console.log('```');
    
    console.log('\n✅ Data migration complete!');
    console.log('   After running the SQL above, ticket creation will work.');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

main().then(() => process.exit(0));
