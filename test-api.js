// Run this script using: node test-api.js

const http = require('http');

const data = JSON.stringify({
  username: "testuser2",
  email: "test2@example.com",
  password: "password123"
});

const options = {
  hostname: 'localhost',
  port: 5000,
  path: '/api/auth/register',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': data.length
  }
};

const req = http.request(options, res => {
  let body = '';
  res.on('data', d => body += d);
  res.on('end', () => {
    console.log(`\nResponse Status: ${res.statusCode}`);
    console.log(`Response Body: ${body}`);
    if (res.statusCode === 500) {
      console.log('\n❌ Your server returned a 500 error! This almost certainly means MONGODB IS NOT RUNNING locally on your machine.');
    } else {
      console.log('\n✅ The server responded successfully!');
    }
  });
});

req.on('error', error => {
  console.error('\n❌ Could not connect to the server. Is it running?', error.message);
});

req.write(data);
req.end();
