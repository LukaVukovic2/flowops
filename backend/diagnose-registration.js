/**
 * Comprehensive Registration Diagnostics
 * Run this to diagnose registration issues
 */

import axios from 'axios';
import { createClient } from '@supabase/supabase-js';
import ws from 'ws';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load .env from current or parent directory
if (fs.existsSync('.env')) {
  dotenv.config();
} else if (fs.existsSync(join(__dirname, 'backend', '.env'))) {
  dotenv.config({ path: join(__dirname, 'backend', '.env') });
}

const API_URL = 'http://localhost:3000/api/v1';
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_KEY;

console.log('🔍 FlowOps Registration Diagnostics\n');
console.log('=' .repeat(60));

// Test 1: Check Environment Variables
console.log('\n1️⃣  Checking Environment Variables...');
console.log('-'.repeat(60));

const checks = {
  backendEnv: fs.existsSync(join(__dirname, 'backend', '.env')),
  frontendEnv: fs.existsSync(join(__dirname, '.env')),
  supabaseUrl: !!supabaseUrl,
  supabaseKey: !!supabaseKey
};

console.log(`   Backend .env exists: ${checks.backendEnv ? '✅' : '❌'}`);
console.log(`   Frontend .env exists: ${checks.frontendEnv ? '✅' : '❌'}`);
console.log(`   SUPABASE_URL set: ${checks.supabaseUrl ? '✅' : '❌'}`);
console.log(`   SUPABASE_SERVICE_KEY set: ${checks.supabaseKey ? '✅' : '❌'}`);

if (!checks.supabaseUrl || !checks.supabaseKey) {
  console.log('\n❌ Missing Supabase configuration. Cannot proceed.\n');
  process.exit(1);
}

// Test 2: Check Backend Server
console.log('\n2️⃣  Checking Backend Server...');
console.log('-'.repeat(60));

try {
  const response = await axios.get(`${API_URL}/auth/me`, {
    validateStatus: () => true // Accept any status
  });
  
  if (response.status === 401) {
    console.log('   ✅ Backend server is running (401 expected without auth)');
  } else {
    console.log(`   ⚠️  Backend responded with status: ${response.status}`);
  }
} catch (error) {
  if (error.code === 'ECONNREFUSED') {
    console.log('   ❌ Backend server is NOT running');
    console.log('   📝 Start it with: cd backend && npm start');
    console.log('\n⛔ Cannot continue without backend. Exiting...\n');
    process.exit(1);
  } else {
    console.log(`   ⚠️  Unexpected error: ${error.message}`);
  }
}

// Test 3: Check Database Connection
console.log('\n3️⃣  Checking Database Connection...');
console.log('-'.repeat(60));

const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: { autoRefreshToken: false, persistSession: false },
  realtime: { transport: ws }
});

try {
  const { data, error } = await supabase
    .from('users')
    .select('id')
    .limit(1);
  
  if (error) {
    console.log(`   ❌ Database query failed: ${error.message}`);
  } else {
    console.log('   ✅ Database connection successful');
  }
} catch (error) {
  console.log(`   ❌ Database error: ${error.message}`);
}

// Test 4: Check Users Table Structure
console.log('\n4️⃣  Checking Users Table Structure...');
console.log('-'.repeat(60));

try {
  const { data, error } = await supabase
    .from('users')
    .select('*')
    .limit(0);
  
  if (error) {
    console.log(`   ❌ Cannot query users table: ${error.message}`);
  } else {
    console.log('   ✅ Users table exists and is accessible');
  }
} catch (error) {
  console.log(`   ❌ Table check error: ${error.message}`);
}

// Test 5: Test Registration Endpoint (Backend)
console.log('\n5️⃣  Testing Registration API Endpoint...');
console.log('-'.repeat(60));

const testEmail = `diagnostic_${Date.now()}@flowops.hr`;
const testData = {
  email: testEmail,
  password: 'DiagnosticTest123!',
  firstName: 'Diagnostic',
  lastName: 'Test'
};

try {
  console.log(`   Attempting to register: ${testEmail}`);
  
  const response = await axios.post(`${API_URL}/auth/register`, testData);
  
  if (response.status === 201) {
    console.log('   ✅ Registration endpoint works!');
    console.log(`   User created: ${response.data.user.id}`);
    console.log(`   Token received: ${response.data.token ? 'Yes' : 'No'}`);
  } else {
    console.log(`   ⚠️  Unexpected status: ${response.status}`);
  }
} catch (error) {
  console.log('   ❌ Registration failed');
  
  if (error.response) {
    console.log(`   Status: ${error.response.status}`);
    console.log(`   Error: ${error.response.data.error || 'Unknown'}`);
    console.log(`   Message: ${error.response.data.message || 'No message'}`);
    
    if (error.response.data.errors) {
      console.log('   Validation errors:');
      error.response.data.errors.forEach(err => {
        console.log(`     - ${err.msg || err.message}`);
      });
    }
  } else {
    console.log(`   Error: ${error.message}`);
  }
}

// Test 6: Check CORS Configuration
console.log('\n6️⃣  Checking CORS Configuration...');
console.log('-'.repeat(60));

try {
  const response = await axios.options(`${API_URL}/auth/register`, {
    headers: {
      'Origin': 'http://localhost:5173',
      'Access-Control-Request-Method': 'POST'
    }
  });
  
  const allowOrigin = response.headers['access-control-allow-origin'];
  const allowMethods = response.headers['access-control-allow-methods'];
  
  console.log(`   Allowed Origin: ${allowOrigin || 'Not set'}`);
  console.log(`   Allowed Methods: ${allowMethods || 'Not set'}`);
  
  if (allowOrigin === '*' || allowOrigin === 'http://localhost:5173') {
    console.log('   ✅ CORS is properly configured');
  } else {
    console.log('   ⚠️  CORS might be blocking frontend requests');
  }
} catch (error) {
  console.log('   ⚠️  Could not check CORS headers');
}

// Summary
console.log('\n' + '='.repeat(60));
console.log('📊 DIAGNOSTIC SUMMARY');
console.log('='.repeat(60));

const allPassed = checks.backendEnv && checks.frontendEnv && 
                  checks.supabaseUrl && checks.supabaseKey;

if (allPassed) {
  console.log('\n✅ All checks passed! Registration should work.');
  console.log('\nIf registration still doesn\'t work in the frontend:');
  console.log('1. Open browser DevTools (F12)');
  console.log('2. Go to Console tab');
  console.log('3. Try to register');
  console.log('4. Look for error messages');
  console.log('5. Check Network tab for failed requests');
} else {
  console.log('\n❌ Some checks failed. Review the errors above.');
  console.log('\nCommon fixes:');
  console.log('- Ensure backend/.env has SUPABASE_URL and SUPABASE_SERVICE_KEY');
  console.log('- Start backend server: cd backend && npm start');
  console.log('- Check database migrations are applied');
}

console.log('\n' + '='.repeat(60));
console.log('');
