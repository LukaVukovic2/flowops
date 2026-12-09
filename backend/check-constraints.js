/**
 * Check current database constraints
 * Run with: node check-constraints.js
 */

import supabase from './src/config/database.js';
import dotenv from 'dotenv';

dotenv.config();

async function main() {
  console.log('🔍 Checking database constraints and current tickets...\n');

  try {
    // Try to get some tickets to see what values exist
    console.log('1. Checking existing tickets:');
    const { data: tickets, error: ticketsError } = await supabase
      .from('tickets')
      .select('id, status, priority')
      .limit(5);
    
    if (ticketsError) {
      console.log('   ❌ Error:', ticketsError.message);
    } else if (tickets && tickets.length > 0) {
      console.log(`   Found ${tickets.length} tickets:`);
      tickets.forEach(t => {
        console.log(`   - ID: ${t.id.substring(0, 8)}... Status: "${t.status}", Priority: "${t.priority}"`);
      });
    } else {
      console.log('   No tickets found in database');
    }

    console.log('\n2. Testing ticket creation with "Novi" status:');
    const testData = {
      title: 'Test tiket - provera statusa',
      description: 'Testiranje',
      status: 'Novi',
      priority: 'Visoki',
      creator_id: 'f6010379-999c-4f6e-9fbb-357563d01374' // Your user ID from the error
    };

    const { data: newTicket, error: createError } = await supabase
      .from('tickets')
      .insert([testData])
      .select()
      .single();
    
    if (createError) {
      console.log('   ❌ Error creating ticket:', createError.message);
      console.log('   Error details:', JSON.stringify(createError, null, 2));
    } else {
      console.log('   ✅ Successfully created test ticket:', newTicket.id);
      
      // Clean up - delete the test ticket
      await supabase.from('tickets').delete().eq('id', newTicket.id);
      console.log('   🧹 Cleaned up test ticket');
    }

    console.log('\n3. Required SQL to fix constraints:');
    console.log('   Run this in Supabase SQL Editor:\n');
    console.log('   -- Drop old constraints');
    console.log('   ALTER TABLE tickets DROP CONSTRAINT IF EXISTS tickets_status_check;');
    console.log('   ALTER TABLE tickets DROP CONSTRAINT IF EXISTS tickets_priority_check;');
    console.log('   ');
    console.log('   -- Add new constraints with masculine forms');
    console.log("   ALTER TABLE tickets ADD CONSTRAINT tickets_status_check");
    console.log("     CHECK (status IN ('Novi', 'U radu', 'Na čekanju', 'Riješen', 'Zatvoren'));");
    console.log('   ');
    console.log("   ALTER TABLE tickets ADD CONSTRAINT tickets_priority_check");
    console.log("     CHECK (priority IN ('Niski', 'Srednji', 'Visoki', 'Hitni'));");
    console.log('');
    
  } catch (error) {
    console.error('❌ Unexpected error:', error.message);
    console.error(error.stack);
  }
}

main().then(() => process.exit(0));
