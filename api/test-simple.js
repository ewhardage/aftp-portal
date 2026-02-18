#!/usr/bin/env node
// Simple test to verify API is responding

const http = require('http');

console.log('Testing API connection...\n');

// Test 1: Root
http.get('http://localhost:5002', (res) => {
  console.log(`Root (/) - Status: ${res.statusCode}`);
  res.on('data', () => {});
  res.on('end', () => {
    // Test 2: Health
    http.get('http://localhost:5002/api/health', (res2) => {
      console.log(`Health (/api/health) - Status: ${res2.statusCode}`);
      let data = '';
      res2.on('data', (chunk) => { data += chunk; });
      res2.on('end', () => {
        if (res2.statusCode === 200) {
          console.log('✅ Health endpoint works!');
          console.log('Response:', data.substring(0, 200));
        } else {
          console.log('❌ Health endpoint failed');
          console.log('Response:', data);
        }
        
        // Test 3: Swagger
        http.get('http://localhost:5002/swagger', (res3) => {
          console.log(`\nSwagger (/swagger) - Status: ${res3.statusCode}`);
          if (res3.statusCode === 200) {
            console.log('✅ Swagger UI is accessible');
          } else {
            console.log('❌ Swagger UI not accessible');
          }
        }).on('error', (err) => {
          console.log('❌ Error accessing Swagger:', err.message);
        });
      });
    }).on('error', (err) => {
      console.log('❌ Error accessing health endpoint:', err.message);
    });
  });
}).on('error', (err) => {
  console.log('❌ Error connecting to API:', err.message);
  console.log('\n💡 Make sure the API is running:');
  console.log('   cd api');
  console.log('   dotnet run --urls "http://localhost:5002"');
});
