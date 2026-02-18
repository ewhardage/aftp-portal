#!/usr/bin/env node
/**
 * Comprehensive API Test Script
 * Tests all endpoints of the AFTP Portal API
 * 
 * Usage: node test-all-endpoints.js
 * Prerequisites: API must be running on http://localhost:5002
 */

const http = require('http');

const API_BASE = 'http://localhost:5002/api';
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m'
};

let testsPassed = 0;
let testsFailed = 0;
const results = [];

function makeRequest(method, path, data = null) {
  return new Promise((resolve, reject) => {
    // Construct full URL
    let fullPath = path.startsWith('/') ? path : '/' + path;
    if (!fullPath.startsWith('/api/')) {
      fullPath = '/api' + fullPath;
    }
    
    const options = {
      hostname: 'localhost',
      port: 5002,
      path: fullPath,
      method: method,
      headers: {
        'Content-Type': 'application/json'
      }
    };

    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => { body += chunk; });
      res.on('end', () => {
        try {
          const parsed = body ? JSON.parse(body) : {};
          resolve({ status: res.statusCode, data: parsed, headers: res.headers });
        } catch (e) {
          resolve({ status: res.statusCode, data: body, headers: res.headers });
        }
      });
    });

    req.on('error', (error) => {
      reject(error);
    });

    if (data) {
      req.write(JSON.stringify(data));
    }

    req.end();
  });
}

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function test(name, testFn) {
  return async () => {
    try {
      log(`\n🧪 Testing: ${name}`, 'cyan');
      await testFn();
      testsPassed++;
      log(`✅ PASS: ${name}`, 'green');
      results.push({ name, status: 'PASS' });
    } catch (error) {
      testsFailed++;
      log(`❌ FAIL: ${name}`, 'red');
      log(`   Error: ${error.message}`, 'red');
      results.push({ name, status: 'FAIL', error: error.message });
    }
  };
}

async function runTests() {
  log('\n' + '='.repeat(60), 'blue');
  log('🚀 AFTP Portal API - Comprehensive Test Suite', 'blue');
  log('='.repeat(60), 'blue');

  // Test 1: Health Check
  await test('Health Endpoint', async () => {
    const response = await makeRequest('GET', '/health');
    if (response.status !== 200) {
      throw new Error(`Expected 200, got ${response.status}`);
    }
    if (response.data.status !== 'healthy') {
      throw new Error(`Expected healthy status, got ${response.data.status}`);
    }
    log(`   Status: ${response.data.status}`, 'green');
    log(`   Database: ${response.data.database}`, 'green');
    log(`   Tables: ${response.data.tables?.join(', ') || 'none'}`, 'green');
  })();

  // Test 2: Seed Data
  let seedResult = null;
  await test('Seed Data Endpoint', async () => {
    const response = await makeRequest('POST', '/seed');
    if (response.status !== 200) {
      throw new Error(`Expected 200, got ${response.status}`);
    }
    seedResult = response.data.results;
    log(`   Decisions created: ${seedResult.decisionsCreated}`, 'green');
    log(`   Appeals created: ${seedResult.appealsCreated}`, 'green');
    log(`   Questions created: ${seedResult.questionsCreated}`, 'green');
    if (seedResult.errors && seedResult.errors.length > 0) {
      log(`   ⚠️  Errors: ${seedResult.errors.join(', ')}`, 'yellow');
    }
  })();

  // Test 3: Get Decisions by User
  let decisionId = null;
  await test('Get Decisions by User', async () => {
    const response = await makeRequest('GET', '/decisions/user/USR-2847');
    if (response.status !== 200) {
      throw new Error(`Expected 200, got ${response.status}`);
    }
    if (!Array.isArray(response.data)) {
      throw new Error('Expected array of decisions');
    }
    if (response.data.length === 0) {
      throw new Error('No decisions found - seed may have failed');
    }
    decisionId = response.data[0].id;
    log(`   Found ${response.data.length} decisions`, 'green');
    log(`   First decision ID: ${decisionId}`, 'green');
    log(`   Decision type: ${response.data[0].decisionType}`, 'green');
    log(`   Decision result: ${response.data[0].decisionResult}`, 'green');
  })();

  // Test 4: Get Single Decision
  await test('Get Single Decision', async () => {
    if (!decisionId) {
      throw new Error('No decision ID available from previous test');
    }
    const response = await makeRequest('GET', `/decisions/${decisionId}`);
    if (response.status !== 200) {
      throw new Error(`Expected 200, got ${response.status}`);
    }
    log(`   Decision ID: ${response.data.id}`, 'green');
    log(`   User ID: ${response.data.userId}`, 'green');
    log(`   Explanation: ${response.data.explanation?.substring(0, 50)}...`, 'green');
  })();

  // Test 5: Get Pending Appeals
  let appealTrackingNumber = null;
  await test('Get Pending Appeals', async () => {
    const response = await makeRequest('GET', '/appeals/pending');
    if (response.status !== 200) {
      throw new Error(`Expected 200, got ${response.status}`);
    }
    if (!Array.isArray(response.data)) {
      throw new Error('Expected array of appeals');
    }
    log(`   Found ${response.data.length} pending appeals`, 'green');
    if (response.data.length > 0) {
      appealTrackingNumber = response.data[0].appealTrackingNumber;
      log(`   First appeal tracking: ${appealTrackingNumber}`, 'green');
    }
  })();

  // Test 6: Get Appeal by Tracking Number
  if (appealTrackingNumber) {
    await test('Get Appeal by Tracking Number', async () => {
      const response = await makeRequest('GET', `/appeals/${appealTrackingNumber}`);
      if (response.status !== 200) {
        throw new Error(`Expected 200, got ${response.status}`);
      }
      log(`   Tracking: ${response.data.appealTrackingNumber}`, 'green');
      log(`   Status: ${response.data.status}`, 'green');
      log(`   Decision ID: ${response.data.decisionId}`, 'green');
    })();
  }

  // Test 7: Create Appeal
  let newAppealId = null;
  await test('Create Appeal', async () => {
    if (!decisionId) {
      throw new Error('No decision ID available');
    }
    const response = await makeRequest('POST', '/appeals', {
      decisionId: decisionId,
      userExplanation: 'Test appeal from automated test script',
      additionalContext: 'This is a test appeal created during API testing'
    });
    if (response.status !== 201 && response.status !== 200) {
      throw new Error(`Expected 201 or 200, got ${response.status}: ${JSON.stringify(response.data)}`);
    }
    newAppealId = response.data.id;
    appealTrackingNumber = response.data.appealTrackingNumber;
    log(`   Created appeal ID: ${newAppealId}`, 'green');
    log(`   Tracking number: ${appealTrackingNumber}`, 'green');
    log(`   Status: ${response.data.status}`, 'green');
  })();

  // Test 8: Review Appeal
  if (newAppealId) {
    await test('Review Appeal', async () => {
      const response = await makeRequest('PUT', `/appeals/${newAppealId}/review`, {
        reviewerId: 'test-reviewer-001',
        status: 'Approved',
        reviewRationale: 'Test review - approved for testing purposes',
        guidanceProvided: 'This was a test appeal'
      });
      if (response.status !== 200) {
        throw new Error(`Expected 200, got ${response.status}: ${JSON.stringify(response.data)}`);
      }
      log(`   Appeal reviewed: ${response.data.status}`, 'green');
      log(`   Reviewer: ${response.data.reviewerId}`, 'green');
    })();
  }

  // Test 9: Get Metrics
  await test('Get Metrics', async () => {
    const response = await makeRequest('GET', '/metrics');
    if (response.status !== 200) {
      throw new Error(`Expected 200, got ${response.status}`);
    }
    log(`   Total decisions: ${response.data.totalDecisions}`, 'green');
    log(`   Total appeals: ${response.data.totalAppeals}`, 'green');
    log(`   Approval rate: ${(response.data.appealApprovalRate * 100).toFixed(1)}%`, 'green');
    if (response.data.decisionsByResult) {
      log(`   Decisions by result: ${JSON.stringify(response.data.decisionsByResult)}`, 'green');
    }
  })();

  // Test 10: Get Audit Trail
  await test('Get Audit Trail', async () => {
    const response = await makeRequest('GET', '/audittrail');
    if (response.status !== 200) {
      throw new Error(`Expected 200, got ${response.status}`);
    }
    if (!Array.isArray(response.data)) {
      throw new Error('Expected array of audit entries');
    }
    log(`   Found ${response.data.length} audit entries`, 'green');
    if (response.data.length > 0) {
      log(`   Latest entry: ${response.data[0].action} on ${response.data[0].entityType}`, 'green');
    }
  })();

  // Test 11: Get Questions for Decision
  if (decisionId) {
    await test('Get Questions for Decision', async () => {
      const response = await makeRequest('GET', `/decisions/${decisionId}/questions`);
      if (response.status !== 200) {
        throw new Error(`Expected 200, got ${response.status}`);
      }
      if (!Array.isArray(response.data)) {
        throw new Error('Expected array of questions');
      }
      log(`   Found ${response.data.length} questions`, 'green');
    })();
  }

  // Summary
  log('\n' + '='.repeat(60), 'blue');
  log('📊 Test Summary', 'blue');
  log('='.repeat(60), 'blue');
  log(`✅ Passed: ${testsPassed}`, 'green');
  log(`❌ Failed: ${testsFailed}`, testsFailed > 0 ? 'red' : 'green');
  log(`📈 Success Rate: ${((testsPassed / (testsPassed + testsFailed)) * 100).toFixed(1)}%`, 'cyan');

  if (testsFailed > 0) {
    log('\n❌ Failed Tests:', 'red');
    results.filter(r => r.status === 'FAIL').forEach(r => {
      log(`   - ${r.name}: ${r.error}`, 'red');
    });
  }

  log('\n' + '='.repeat(60), 'blue');
  if (testsFailed === 0) {
    log('🎉 All tests passed!', 'green');
    process.exit(0);
  } else {
    log('⚠️  Some tests failed. Check errors above.', 'yellow');
    process.exit(1);
  }
}

// Check if API is running first
makeRequest('GET', '/health')
  .then(() => {
    log('✅ API is running, starting tests...', 'green');
    runTests();
  })
  .catch((error) => {
    log('\n❌ ERROR: Cannot connect to API', 'red');
    log(`   ${error.message}`, 'red');
    log('\n💡 Make sure the API is running:', 'yellow');
    log('   cd api', 'yellow');
    log('   dotnet run --urls "http://localhost:5002"', 'yellow');
    process.exit(1);
  });
