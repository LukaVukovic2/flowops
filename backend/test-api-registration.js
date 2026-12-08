/**
 * Test script to verify the registration API endpoint
 */

import axios from 'axios';

const API_BASE_URL = 'http://localhost:3000/api/v1';

async function testRegistrationAPI() {
  try {
    console.log('Testing registration API endpoint...\n');
    console.log('Target:', `${API_BASE_URL}/auth/register\n`);

    const testUser = {
      email: `api_test_${Date.now()}@flowops.hr`,
      password: 'TestPassword123!',
      firstName: 'API',
      lastName: 'Test'
    };

    console.log('Sending registration request...');
    console.log('Data:', JSON.stringify(testUser, null, 2));

    const response = await axios.post(`${API_BASE_URL}/auth/register`, testUser);

    console.log('\n✅ Registration successful!');
    console.log('\nResponse data:');
    console.log('User ID:', response.data.user?.id);
    console.log('Email:', response.data.user?.email);
    console.log('Role:', response.data.user?.role);
    console.log('Token received:', response.data.token ? 'Yes' : 'No');

    return true;
  } catch (error) {
    console.error('\n❌ Registration failed!');
    
    if (error.response) {
      console.error('\nHTTP Status:', error.response.status);
      console.error('Error data:', JSON.stringify(error.response.data, null, 2));
    } else if (error.request) {
      console.error('\nNo response received from server');
      console.error('Is the backend server running on port 3000?');
      console.error('\nTo start the server, run:');
      console.error('  cd backend');
      console.error('  npm start');
    } else {
      console.error('\nError:', error.message);
    }
    
    return false;
  }
}

testRegistrationAPI();
