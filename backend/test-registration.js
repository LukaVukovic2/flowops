/**
 * Test script to debug registration issues
 */

import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';
import ws from 'ws';
import { hashPassword } from './src/utils/password.js';

dotenv.config();

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_KEY;

console.log('Environment check:');
console.log('SUPABASE_URL:', supabaseUrl ? '✓ Set' : '✗ Missing');
console.log('SUPABASE_SERVICE_KEY:', supabaseServiceKey ? '✓ Set' : '✗ Missing');
console.log('');

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('❌ Missing Supabase configuration');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  },
  realtime: {
    transport: ws
  }
});

async function testRegistration() {
  try {
    console.log('Testing user registration...\n');

    const testEmail = `test_${Date.now()}@flowops.hr`;
    const testPassword = 'Test123!@#';

    console.log('1. Hashing password...');
    const passwordHash = await hashPassword(testPassword);
    console.log('   ✓ Password hashed successfully');

    console.log('\n2. Checking if table exists...');
    const { data: tables, error: tableError } = await supabase
      .from('users')
      .select('id')
      .limit(1);
    
    if (tableError) {
      console.error('   ✗ Table check error:', tableError);
      return;
    }
    console.log('   ✓ Users table exists');

    console.log('\n3. Attempting to insert user...');
    const { data: newUser, error: createError } = await supabase
      .from('users')
      .insert({
        email: testEmail,
        password_hash: passwordHash,
        role: 'Registrirani_Korisnik',
        first_name: 'Test',
        last_name: 'User',
        is_active: true
      })
      .select('id, email, role, first_name, last_name, created_at')
      .single();

    if (createError) {
      console.error('   ✗ Insert error:', createError);
      console.error('\nError details:');
      console.error('   Code:', createError.code);
      console.error('   Message:', createError.message);
      console.error('   Details:', createError.details);
      console.error('   Hint:', createError.hint);
      return;
    }

    console.log('   ✓ User created successfully!');
    console.log('\nCreated user:');
    console.log('   ID:', newUser.id);
    console.log('   Email:', newUser.email);
    console.log('   Role:', newUser.role);
    console.log('   Name:', newUser.first_name, newUser.last_name);
    console.log('   Created:', newUser.created_at);

    console.log('\n4. Verifying user can be fetched...');
    const { data: fetchedUser, error: fetchError } = await supabase
      .from('users')
      .select('*')
      .eq('email', testEmail)
      .single();

    if (fetchError) {
      console.error('   ✗ Fetch error:', fetchError);
      return;
    }

    console.log('   ✓ User fetched successfully');
    console.log('\n✅ Registration test PASSED!');

  } catch (error) {
    console.error('\n❌ Test failed with exception:', error.message);
    console.error('Stack:', error.stack);
  }
}

testRegistration();
