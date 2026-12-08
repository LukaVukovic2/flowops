/**
 * FlowOps Demo Readiness Verification Script
 * 
 * This script verifies that all components are ready for the 25-minute demo
 * Run with: node verify-demo-readiness.js
 */

import http from 'http';
import https from 'https';

// ANSI color codes
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
  bold: '\x1b[1m',
};

const checks = [];
let passedChecks = 0;
let failedChecks = 0;

function log(message, type = 'info') {
  const icons = {
    success: '✓',
    error: '✗',
    warning: '⚠',
    info: 'ℹ'
  };
  
  const colorMap = {
    success: colors.green,
    error: colors.red,
    warning: colors.yellow,
    info: colors.cyan
  };
  
  const icon = icons[type] || icons.info;
  const color = colorMap[type] || colors.cyan;
  
  console.log(`${color}${icon} ${message}${colors.reset}`);
}

function logHeader(text) {
  console.log(`\n${colors.blue}${colors.bold}${'='.repeat(60)}${colors.reset}`);
  console.log(`${colors.cyan}${colors.bold}${text}${colors.reset}`);
  console.log(`${colors.blue}${'='.repeat(60)}${colors.reset}\n`);
}

function logSection(text) {
  console.log(`\n${colors.yellow}${colors.bold}${text}${colors.reset}`);
  console.log(`${colors.yellow}${'-'.repeat(40)}${colors.reset}`);
}

async function checkHTTP(url, description) {
  return new Promise((resolve) => {
    const urlObj = new URL(url);
    const client = urlObj.protocol === 'https:' ? https : http;
    
    const req = client.get(url, { timeout: 5000 }, (res) => {
      if (res.statusCode >= 200 && res.statusCode < 400) {
        log(`${description} - OK (${res.statusCode})`, 'success');
        passedChecks++;
        resolve(true);
      } else {
        log(`${description} - Unexpected status ${res.statusCode}`, 'warning');
        failedChecks++;
        resolve(false);
      }
    });
    
    req.on('error', (err) => {
      log(`${description} - Failed: ${err.message}`, 'error');
      failedChecks++;
      resolve(false);
    });
    
    req.on('timeout', () => {
      req.destroy();
      log(`${description} - Timeout`, 'error');
      failedChecks++;
      resolve(false);
    });
  });
}

async function runChecks() {
  logHeader('FlowOps Platform - Demo Readiness Verification');
  
  // 1. Backend Server Check
  logSection('1. Backend Server');
  await checkHTTP('http://localhost:3000/api/v1/health', 'Backend health endpoint');
  
  // Try alternative endpoints if health fails
  console.log('');
  
  // 2. Frontend Application Check
  logSection('2. Frontend Application');
  await checkHTTP('http://localhost:5173', 'Frontend development server');
  
  // 3. External Service Integration
  logSection('3. External Services');
  await checkHTTP('https://www.githubstatus.com/api/v2/status.json', 'GitHub Status API (external)');
  
  // 4. Demo Data Verification
  logSection('4. Demo Data');
  log('Seed data verification requires database connection', 'info');
  log('Run: node backend/load-seed-data.js to ensure seed data is loaded', 'info');
  
  // 5. Demo Accounts
  logSection('5. Demo Accounts Available');
  const accounts = [
    'Administrator: admin@flowops.hr / FlowOps2024!',
    'Tehničar: tehnicar@flowops.hr / FlowOps2024!',
    'Registrirani Korisnik: ivan.novak@flowops.hr / FlowOps2024!',
    'Registrirani Korisnik: petra.babic@flowops.hr / FlowOps2024!',
    'Registrirani Korisnik: josip.maric@flowops.hr / FlowOps2024!'
  ];
  
  accounts.forEach(account => {
    log(account, 'info');
  });
  
  // Summary
  logSection('Summary');
  const totalChecks = passedChecks + failedChecks;
  
  console.log(`${colors.bold}Total Checks:${colors.reset} ${totalChecks}`);
  console.log(`${colors.green}${colors.bold}Passed:${colors.reset} ${passedChecks}`);
  
  if (failedChecks > 0) {
    console.log(`${colors.red}${colors.bold}Failed:${colors.reset} ${failedChecks}`);
  }
  
  console.log('');
  
  if (failedChecks === 0) {
    logHeader('✓ System Ready for Demo!');
    log('All checks passed. You can proceed with the demo rehearsal.', 'success');
    log('Open demo-rehearsal-checklist.md to begin the walkthrough.', 'info');
  } else {
    logHeader('⚠ System Not Ready');
    log('Some checks failed. Please review the errors above.', 'warning');
    log('', 'info');
    log('Quick Start Commands:', 'info');
    log('  1. Start Backend:  cd backend && npm run dev', 'info');
    log('  2. Start Frontend: npm run dev', 'info');
    log('  3. Load Seed Data: node backend/load-seed-data.js', 'info');
  }
  
  console.log('');
  
  // Demo Preparation Checklist
  logSection('Demo Preparation Checklist');
  const checklist = [
    'Review DEMO_WORKFLOW.md (25-minute guide)',
    'Review demo-rehearsal-checklist.md (verification checklist)',
    'Clear browser cache',
    'Set browser zoom to 125-150% for visibility',
    'Close unnecessary browser tabs',
    'Prepare backup browser tabs with key screens',
    'Print or have account credentials readily available',
    'Review Q&A preparation in DEMO_WORKFLOW.md',
    'Practice demo flow at least twice'
  ];
  
  checklist.forEach((item, i) => {
    console.log(`  ${i + 1}. ${item}`);
  });
  
  console.log('');
  logHeader('Demo Resources');
  log('📄 DEMO_WORKFLOW.md - Complete 25-minute demo script', 'info');
  log('📋 demo-rehearsal-checklist.md - Verification checklist', 'info');
  log('🗃️ supabase/seed.sql - Demo data (Croatian language)', 'info');
  log('📚 API.md - API documentation', 'info');
  log('📘 docs/ - Additional documentation', 'info');
  
  console.log('');
}

// Run verification
runChecks().then(() => {
  process.exit(failedChecks > 0 ? 1 : 0);
}).catch(err => {
  console.error(`${colors.red}Fatal error: ${err.message}${colors.reset}`);
  process.exit(1);
});
