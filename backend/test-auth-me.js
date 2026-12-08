/**
 * Test the /auth/me endpoint
 */

import axios from 'axios';

const API_URL = 'http://localhost:3000/api/v1';

async function testAuthMe() {
  console.log('🧪 Testing /auth/me endpoint\n');

  try {
    // First, register a user to get a token
    console.log('1. Registering test user...');
    const email = `test_${Date.now()}@test.com`;
    
    const regResponse = await axios.post(`${API_URL}/auth/register`, {
      email: email,
      password: 'TestPassword123!',
      firstName: 'Test',
      lastName: 'User'
    });

    console.log('   ✅ Registration successful');
    console.log('   Email:', regResponse.data.user.email);
    console.log('   Token:', regResponse.data.token.substring(0, 50) + '...\n');

    const token = regResponse.data.token;

    // Now test /auth/me with the token
    console.log('2. Testing /auth/me with token...');
    
    try {
      const meResponse = await axios.get(`${API_URL}/auth/me`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      console.log('   ✅ /auth/me successful!');
      console.log('   Response:');
      console.log(JSON.stringify(meResponse.data, null, 2));
      console.log('\n✅ All tests passed!');

    } catch (meError) {
      console.log('   ❌ /auth/me failed!');
      console.log('   Status:', meError.response?.status);
      console.log('   Status Text:', meError.response?.statusText);
      console.log('   Error data:', JSON.stringify(meError.response?.data, null, 2));
      
      if (meError.response?.status === 500) {
        console.log('\n🔥 500 Internal Server Error detected!');
        console.log('This means the backend is crashing.');
        console.log('Check the backend console for error details.');
      }
    }

  } catch (error) {
    console.error('❌ Test failed:', error.message);
    if (error.response) {
      console.error('Response data:', error.response.data);
    }
  }
}

testAuthMe();
