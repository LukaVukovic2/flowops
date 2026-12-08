/**
 * Direct test of dashboard service to see what's failing
 */

import dotenv from 'dotenv';
dotenv.config();

// Import dashboard service
import * as DashboardService from './src/services/dashboard.service.js';

async function testDashboard() {
  console.log('🧪 Testing Dashboard Service Directly\n');
  
  // Test user
  const userId = 'c85d0523-9134-41b4-8301-6038a504442a'; // Use a real user ID
  const role = 'Registrirani_Korisnik';
  
  try {
    console.log('1. Testing getDashboardStatistics...');
    console.log('   User ID:', userId);
    console.log('   Role:', role);
    
    const stats = await DashboardService.getDashboardStatistics(userId, role);
    
    console.log('\n✅ Dashboard stats fetched successfully!');
    console.log(JSON.stringify(stats, null, 2));
    
  } catch (error) {
    console.error('\n❌ Dashboard stats failed!');
    console.error('Error:', error.message);
    console.error('Stack:', error.stack);
  }
  
  try {
    console.log('\n2. Testing getRecentActivity...');
    
    const activity = await DashboardService.getRecentActivity(userId, role, 5);
    
    console.log('\n✅ Recent activity fetched successfully!');
    console.log(JSON.stringify(activity, null, 2));
    
  } catch (error) {
    console.error('\n❌ Recent activity failed!');
    console.error('Error:', error.message);
    console.error('Stack:', error.stack);
  }
}

testDashboard();
