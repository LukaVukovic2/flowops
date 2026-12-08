/**
 * Helper script to update .env files with Supabase keys
 * Run this after copying keys from Supabase dashboard
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

console.log('🔑 Supabase Keys Setup Helper\n');

// Instructions
console.log('📋 Instructions:');
console.log('1. Go to: https://app.supabase.com/project/kknwkvtdxdgblpyjbmud/settings/api');
console.log('2. Under "Publishable key", copy the FULL key');
console.log('3. Under "Secret keys", click the EYE ICON (👁️) to reveal, then copy the FULL key');
console.log('4. Paste them below when prompted\n');

// For now, just show what needs to be updated
console.log('⚠️  Current keys in your .env files are INCOMPLETE/INVALID\n');

const backendEnvPath = path.join(__dirname, 'backend', '.env');
const frontendEnvPath = path.join(__dirname, '.env');

console.log('📝 Files that need to be updated:');
console.log(`   1. ${backendEnvPath}`);
console.log(`   2. ${frontendEnvPath}\n`);

console.log('🔧 Manual Update Required:\n');

console.log('For BACKEND (.env in backend folder):');
console.log('─────────────────────────────────────');
console.log('SUPABASE_URL=https://kknwkvtdxdgblpyjbmud.supabase.co');
console.log('SUPABASE_ANON_KEY=<paste_publishable_key_here>');
console.log('SUPABASE_SERVICE_KEY=<paste_secret_key_here>');
console.log('');

console.log('For FRONTEND (.env in root folder):');
console.log('─────────────────────────────────────');
console.log('VITE_SUPABASE_URL=https://kknwkvtdxdgblpyjbmud.supabase.co');
console.log('VITE_SUPABASE_ANON_KEY=<paste_publishable_key_here>');
console.log('');

console.log('✅ What the keys should look like:');
console.log('   - Publishable key: sb_publishable_... (should be ~40-50 chars)');
console.log('   - Secret key: sb_secret_... (should be ~40-50 chars or longer)');
console.log('');

console.log('⚠️  IMPORTANT:');
console.log('   - Make sure to copy the COMPLETE key (no truncation)');
console.log('   - Click the eye icon to reveal the secret key');
console.log('   - Never commit the secret key to version control');
console.log('   - After updating, restart your backend server\n');

// Verify current keys
console.log('🔍 Checking current backend .env...');
if (fs.existsSync(backendEnvPath)) {
  const backendEnv = fs.readFileSync(backendEnvPath, 'utf8');
  const anonKeyMatch = backendEnv.match(/SUPABASE_ANON_KEY=(.+)/);
  const serviceKeyMatch = backendEnv.match(/SUPABASE_SERVICE_KEY=(.+)/);
  
  if (anonKeyMatch) {
    const key = anonKeyMatch[1].trim();
    console.log(`   SUPABASE_ANON_KEY: ${key.length} characters`);
    if (key.length < 40) {
      console.log('   ❌ Too short! Should be 40+ characters');
    } else if (key.startsWith('sb_publishable_')) {
      console.log('   ✅ Looks like a valid publishable key format');
    }
  }
  
  if (serviceKeyMatch) {
    const key = serviceKeyMatch[1].trim();
    console.log(`   SUPABASE_SERVICE_KEY: ${key.length} characters`);
    if (key.length < 40) {
      console.log('   ❌ Too short! Should be 40+ characters');
    } else if (key.startsWith('sb_secret_')) {
      console.log('   ✅ Looks like a valid secret key format');
    }
  }
} else {
  console.log('   ❌ backend/.env not found');
}

console.log('\n🔍 Checking current frontend .env...');
if (fs.existsSync(frontendEnvPath)) {
  const frontendEnv = fs.readFileSync(frontendEnvPath, 'utf8');
  const anonKeyMatch = frontendEnv.match(/VITE_SUPABASE_ANON_KEY=(.+)/);
  
  if (anonKeyMatch) {
    const key = anonKeyMatch[1].trim();
    console.log(`   VITE_SUPABASE_ANON_KEY: ${key.length} characters`);
    if (key.length < 40) {
      console.log('   ❌ Too short! Should be 40+ characters');
    } else if (key.startsWith('sb_publishable_')) {
      console.log('   ✅ Looks like a valid publishable key format');
    }
  }
} else {
  console.log('   ❌ .env not found');
}

console.log('\n✨ After updating the keys, run:');
console.log('   cd backend');
console.log('   node diagnose-registration.js');
console.log('');
