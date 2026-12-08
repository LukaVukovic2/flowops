/**
 * Manual test script for external service API endpoint
 * Run this to verify the endpoint is working correctly
 */

import axios from 'axios';

const BASE_URL = 'http://localhost:3000/api/v1';

async function testExternalEndpoint() {
  console.log('Testing External Service API Endpoint\n');
  console.log('=====================================\n');

  try {
    // Test 1: Get all external service statuses
    console.log('Test 1: GET /api/v1/external/status');
    const response1 = await axios.get(`${BASE_URL}/external/status`);
    console.log('Status:', response1.status);
    console.log('Response:', JSON.stringify(response1.data, null, 2));
    console.log('✓ Test 1 passed\n');

    // Test 2: Get specific service status
    console.log('Test 2: GET /api/v1/external/status/GitHub');
    const response2 = await axios.get(`${BASE_URL}/external/status/GitHub`);
    console.log('Status:', response2.status);
    console.log('Response:', JSON.stringify(response2.data, null, 2));
    console.log('✓ Test 2 passed\n');

    // Test 3: Try non-existent service
    console.log('Test 3: GET /api/v1/external/status/NonExistent (should return 404 or error)');
    try {
      const response3 = await axios.get(`${BASE_URL}/external/status/NonExistent`);
      console.log('Status:', response3.status);
      console.log('Response:', JSON.stringify(response3.data, null, 2));
    } catch (error) {
      if (error.response) {
        console.log('Status:', error.response.status);
        console.log('Response:', JSON.stringify(error.response.data, null, 2));
        console.log('✓ Test 3 passed (error handled correctly)\n');
      } else {
        throw error;
      }
    }

    console.log('=====================================');
    console.log('All tests completed successfully! ✓');
    
  } catch (error) {
    console.error('\n✗ Test failed:');
    if (error.response) {
      console.error('Status:', error.response.status);
      console.error('Response:', JSON.stringify(error.response.data, null, 2));
    } else if (error.request) {
      console.error('No response received. Is the server running?');
      console.error('Make sure to start the server with: npm start');
    } else {
      console.error('Error:', error.message);
    }
    process.exit(1);
  }
}

// Check if server is running
async function checkServer() {
  try {
    await axios.get(`${BASE_URL.replace('/api/v1', '')}/health`);
    return true;
  } catch (error) {
    return false;
  }
}

// Main execution
(async () => {
  const serverRunning = await checkServer();
  
  if (!serverRunning) {
    console.error('Server is not running!');
    console.error('Please start the server first with: cd backend && npm start');
    process.exit(1);
  }
  
  await testExternalEndpoint();
})();
