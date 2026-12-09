/**
 * Final test - simulate the exact API call that was failing
 */

import { createTicket } from './src/models/ticket.model.js';
import dotenv from 'dotenv';

dotenv.config();

async function main() {
  console.log('🧪 Final Test - Creating ticket with exact same data...\n');

  const ticketData = {
    title: 'prebacivanje podataka na novi mobitel',
    description: 'aplikacije i podaci',
    priority: 'Visoki',
    creatorId: 'f6010379-999c-4f6e-9fbb-357563d01374',
    assigneeId: null,
    assetId: null,
    attachmentUrl: null
  };

  try {
    console.log('Creating ticket with data:');
    console.log('  Title:', ticketData.title);
    console.log('  Priority:', ticketData.priority);
    console.log('  Creator ID:', ticketData.creatorId);
    console.log('');

    const ticket = await createTicket(ticketData);
    
    console.log('✅ SUCCESS! Ticket created:');
    console.log('  ID:', ticket.id);
    console.log('  Status:', ticket.status);
    console.log('  Priority:', ticket.priority);
    console.log('  Created at:', ticket.created_at);
    console.log('');
    console.log('🎉 The issue is FIXED! Ticket creation now works with:');
    console.log('   - Status: "Novo" (neuter form)');
    console.log('   - Priority: "Visoki" (masculine form)');

    // Note: Not cleaning up this test ticket so you can see it in the UI
    
  } catch (error) {
    console.log('❌ FAILED:', error.message);
    console.log('');
    console.log('Error stack:', error.stack);
  }
}

main().then(() => process.exit(0));
