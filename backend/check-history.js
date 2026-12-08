/**
 * Check ticket_history table
 * Quick script to see what's in the database
 */

import supabase from './src/config/database.js';

async function checkHistory() {
  console.log('\n=== Checking ticket_history table ===\n');
  
  // Get all history records
  const { data: history, error } = await supabase
    .from('ticket_history')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(20);
  
  if (error) {
    console.error('Error fetching history:', error);
    return;
  }
  
  console.log(`Total records found: ${history.length}\n`);
  
  if (history.length === 0) {
    console.log('❌ NO HISTORY RECORDS IN DATABASE!\n');
    console.log('This means either:');
    console.log('1. No tickets have been created yet');
    console.log('2. History is not being saved when tickets are created');
    console.log('3. Backend is not being called when creating tickets\n');
  } else {
    console.log('Recent history records:\n');
    history.forEach((record, i) => {
      console.log(`${i + 1}. Action: ${record.action}`);
      console.log(`   Ticket ID: ${record.ticket_id}`);
      console.log(`   User ID: ${record.user_id}`);
      console.log(`   Old Value: ${record.old_value}`);
      console.log(`   New Value: ${record.new_value}`);
      console.log(`   Created: ${record.created_at}`);
      console.log('');
    });
  }
  
  // Check tickets table too
  const { data: tickets, error: ticketError } = await supabase
    .from('tickets')
    .select('id, title, assignee_id, created_at')
    .order('created_at', { ascending: false })
    .limit(5);
  
  if (!ticketError) {
    console.log('\n=== Recent tickets ===\n');
    tickets.forEach((ticket, i) => {
      console.log(`${i + 1}. ${ticket.title}`);
      console.log(`   ID: ${ticket.id}`);
      console.log(`   Assignee: ${ticket.assignee_id || 'Not assigned'}`);
      console.log(`   Created: ${ticket.created_at}`);
      console.log('');
    });
  }
  
  process.exit(0);
}

checkHistory().catch(console.error);
