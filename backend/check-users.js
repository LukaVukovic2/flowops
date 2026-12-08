/**
 * Check all users in the database
 */

import { createClient } from '@supabase/supabase-js';
import ws from 'ws';
import dotenv from 'dotenv';

dotenv.config();

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY,
  {
    auth: { autoRefreshToken: false, persistSession: false },
    realtime: { transport: ws }
  }
);

async function checkUsers() {
  console.log('🔍 Checking users in database...\n');

  try {
    const { data: users, error } = await supabase
      .from('users')
      .select('id, email, role, first_name, last_name, is_active, created_at')
      .order('created_at', { ascending: false })
      .limit(20);

    if (error) {
      console.error('❌ Error fetching users:', error.message);
      return;
    }

    if (!users || users.length === 0) {
      console.log('⚠️  No users found in database.');
      return;
    }

    console.log(`✅ Found ${users.length} user(s) in the database:\n`);
    console.log('─'.repeat(80));

    users.forEach((user, index) => {
      console.log(`${index + 1}. ${user.email}`);
      console.log(`   ID: ${user.id}`);
      console.log(`   Name: ${user.first_name || 'N/A'} ${user.last_name || 'N/A'}`);
      console.log(`   Role: ${user.role}`);
      console.log(`   Active: ${user.is_active ? 'Yes' : 'No'}`);
      console.log(`   Created: ${new Date(user.created_at).toLocaleString()}`);
      console.log('─'.repeat(80));
    });

    console.log(`\n📊 Total users: ${users.length}\n`);

  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

checkUsers();
