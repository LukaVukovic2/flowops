import axios from 'axios';

// Use a valid token from your session
const token = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiIwZmE1NzU1MS05NGQ1LTRlY2QtODFlMS00MjgxMDc5MTIxOTYiLCJlbWFpbCI6InRlc3QzQHRlc3QuY29tIiwicm9sZSI6IlJlZ2lzdHJpcmFuaV9Lb3Jpc25payIsImlhdCI6MTczMzQ3MTAxNCwiZXhwIjoxNzMzNTU3NDE0LCJpc3MiOiJmbG93b3BzLXBsYXRmb3JtIiwic3ViIjoiMGZhNTc1NTEtOTRkNS00ZWNkLTgxZTEtNDI4MTA3OTEyMTk2In0.0xdIfFX5YBNQqzLuqXeKd0S7_IChL3-M9_2XppqhJEY';

async function testAnnouncementsAPI() {
  try {
    console.log('Testing /api/v1/announcements endpoint...\n');
    
    const response = await axios.get('http://localhost:3000/api/v1/announcements', {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    
    console.log('Status:', response.status);
    console.log('Response data type:', typeof response.data);
    console.log('Is array:', Array.isArray(response.data));
    console.log('\nFull response:');
    console.log(JSON.stringify(response.data, null, 2));
    
  } catch (error) {
    console.error('Error:', error.message);
    if (error.response) {
      console.error('Status:', error.response.status);
      console.error('Data:', error.response.data);
    }
  }
}

testAnnouncementsAPI();
