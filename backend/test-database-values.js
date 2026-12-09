/**
 * Test what values the database accepts
 */

import supabase from './src/config/database.js';
import dotenv from 'dotenv';

dotenv.config();

async function testValue(status, priority) {
  const testData = {
    title: `Test - ${status}/${priority}`,
    description: 'Testing',
    status: status,
    priority: priority,
    creator_id: 'f6010379-999c-4f6e-9fbb-357563d01374'
  };

  const { data, error } = await supabase
    .from('tickets')
    .insert([testData])
    .select()
    .single();
  
  if (error) {
    return { success: false, error: error.message };
  } else {
    // Clean up
    await supabase.from('tickets').delete().eq('id', data.id);
    return { success: true };
  }
}

async function main() {
  console.log('Testing database constraints...\n');

  // Test status values
  console.log('Status values:');
  for (const status of ['Novo', 'Novi', 'Nova']) {
    const result = await testValue(status, 'Srednji');
    console.log(`  "${status}": ${result.success ? '✅ Accepted' : '❌ Rejected'}`);
  }

  // Test priority values  
  console.log('\nPriority values (with status "Novo"):');
  for (const priority of ['Niski', 'Srednji', 'Visoki', 'Hitni', 'Niska', 'Srednja', 'Visoka', 'Hitna']) {
    const result = await testValue('Novo', priority);
    console.log(`  "${priority}": ${result.success ? '✅ Accepted' : '❌ Rejected'}`);
  }
}

main().then(() => process.exit(0));
