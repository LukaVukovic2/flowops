/**
 * Quick script to apply the masculine forms migration
 * Run with: node fix-priority-masculine.js
 */

import supabase from './src/config/database.js';
import dotenv from 'dotenv';

dotenv.config();

async function main() {
  console.log('🔧 Applying masculine forms migration...\n');

  try {
    // Update priority values from feminine to masculine
    console.log('1. Updating priority values...');
    
    const updates = [
      { from: 'Niska', to: 'Niski' },
      { from: 'Srednja', to: 'Srednji' },
      { from: 'Visoka', to: 'Visoki' },
      { from: 'Hitna', to: 'Hitni' }
    ];

    for (const { from, to } of updates) {
      const { error } = await supabase
        .from('tickets')
        .update({ priority: to })
        .eq('priority', from);
      
      if (error) {
        console.log(`   ⚠️  Error updating ${from} -> ${to}:`, error.message);
      } else {
        console.log(`   ✓ Updated ${from} -> ${to}`);
      }
    }

    // Note: The constraint needs to be updated via SQL in Supabase dashboard
    console.log('\n2. Database constraint update needed:');
    console.log('   Please run this SQL in your Supabase SQL Editor:');
    console.log('   https://supabase.com/dashboard/project/_/sql\n');
    console.log('   -- Drop old constraint');
    console.log('   ALTER TABLE tickets DROP CONSTRAINT IF EXISTS tickets_priority_check;');
    console.log('   ');
    console.log('   -- Add new constraint with masculine forms');
    console.log("   ALTER TABLE tickets ADD CONSTRAINT tickets_priority_check");
    console.log("     CHECK (priority IN ('Niski', 'Srednji', 'Visoki', 'Hitni'));");
    console.log('');
    
    console.log('\n✅ Data migration complete! Now update the database constraint in Supabase dashboard.');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

main().then(() => process.exit(0));
