/**
 * Quick test ticket creation with correct values
 */

import supabase from './src/config/database.js';
import dotenv from 'dotenv';

dotenv.config();

async function main() {
  console.log('🧪 Testing ticket creation with "Novo" and "Visoki"...\n');

  const testData = {
    title: 'Test - prebacivanje podataka na novi mobitel',
    description: 'aplikacije i podaci',
    status: 'Novo',
    priority: 'Visoki',
    creator_id: 'f6010379-999c-4f6e-9fbb-357563d01374'
  };

  const { data, error } = await supabase
    .from('tickets')
    .insert([testData])
    .select()
    .single();
  
  if (error) {
    console.log('❌ Failed:', error.message);
    console.log('Error code:', error.code);
  } else {
    console.log('✅ Success! Created ticket:', data.id);
    console.log('   Status:', data.status);
    console.log('   Priority:', data.priority);
    
    // Clean up
    await supabase.from('tickets').delete().eq('id', data.id);
    console.log('🧹 Cleaned up test ticket');
  }
}

main().then(() => process.exit(0));
