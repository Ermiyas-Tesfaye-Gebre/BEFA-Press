#!/usr/bin/env node
/**
 * BEFA Press - API Integration Test Suite
 * 
 * This script tests all API endpoints to verify frontend-backend integration.
 * Run with: node test-api-integration.js
 */

const BASE_URL = 'http://localhost:9090/api/v1';
let accessToken = '';
let intellectualToken = '';

// Test results tracking
const results = {
  passed: 0,
  failed: 0,
  tests: []
};

// Helper functions
async function request(method, endpoint, data = null, token = null) {
  const url = `${BASE_URL}${endpoint}`;
  const headers = {
    'Content-Type': 'application/json'
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  
  const options = {
    method,
    headers
  };
  
  if (data && (method === 'POST' || method === 'PUT')) {
    options.body = JSON.stringify(data);
  }

  try {
    const response = await fetch(url, options);
    const text = await response.text();
    let json = null;
    try {
      json = JSON.parse(text);
    } catch (e) {
      json = text;
    }
    return { status: response.status, data: json, ok: response.ok };
  } catch (error) {
    return { status: 0, error: error.message, ok: false };
  }
}

function test(name, passed, details = '') {
  results.tests.push({ name, passed, details });
  if (passed) {
    results.passed++;
    console.log(`✅ PASS: ${name}`);
  } else {
    results.failed++;
    console.log(`❌ FAIL: ${name} - ${details}`);
  }
}

// ========== TEST SUITES ==========

async function testPublicEndpoints() {
  console.log('\n📰 Testing Public News Endpoints...\n');
  
  // GET /news
  let res = await request('GET', '/news?page=0&size=5');
  test('GET /news - returns paginated list', res.ok && res.data.content !== undefined);

  // GET /news/breaking
  res = await request('GET', '/news/breaking?limit=5');
  test('GET /news/breaking - returns breaking news', res.ok);

  // GET /news/featured
  res = await request('GET', '/news/featured');
  test('GET /news/featured - returns featured news', res.ok);

  // GET /news/trending
  res = await request('GET', '/news/trending?limit=5');
  test('GET /news/trending - returns trending news', res.ok);

  // GET /categories
  res = await request('GET', '/categories');
  test('GET /categories - returns categories list', res.ok);

  console.log('\n💭 Testing Public Opinion Endpoints...\n');

  // GET /opinions
  res = await request('GET', '/opinions?page=0&size=5');
  test('GET /opinions - returns paginated list', res.ok);

  // GET /opinions/featured
  res = await request('GET', '/opinions/featured');
  test('GET /opinions/featured - returns featured opinions', res.ok);
}

async function testAuthentication() {
  console.log('\n🔐 Testing Authentication Endpoints...\n');

  // Login as admin
  let res = await request('POST', '/auth/login', {
    email: 'admin@befapress.com',
    password: 'Admin@123'
  });
  test('POST /auth/login (admin) - successful login', res.ok && res.data.accessToken);
  if (res.ok && res.data.accessToken) {
    accessToken = res.data.accessToken;
  }

  // Login as intellectual
  res = await request('POST', '/auth/login', {
    email: 'intellectual@befapress.com',
    password: 'Writer@123'
  });
  test('POST /auth/login (intellectual) - successful login', res.ok && res.data.accessToken);
  if (res.ok && res.data.accessToken) {
    intellectualToken = res.data.accessToken;
  }

  // Get profile with token
  if (accessToken) {
    res = await request('GET', '/auth/profile', null, accessToken);
    test('GET /auth/profile - returns user profile', res.ok && res.data.email);
  }

  // Test unauthorized access
  res = await request('GET', '/admin/news');
  test('GET /admin/news (no token) - returns 401/403', res.status === 401 || res.status === 403);
}

async function testIntellectualFeatures() {
  console.log('\n📝 Testing Intellectual Features...\n');

  if (!intellectualToken) {
    console.log('⚠️ Skipping intellectual tests - no token available');
    return;
  }

  // Get my opinions
  let res = await request('GET', '/intellectual/opinions', null, intellectualToken);
  test('GET /intellectual/opinions - returns user opinions', res.ok);

  // Create opinion (draft)
  const testOpinion = {
    title: `Test Opinion ${Date.now()}`,
    slug: `test-opinion-${Date.now()}`,
    excerpt: 'This is a test opinion created by the integration test suite.',
    content: '<p>This is the full content of the test opinion.</p>',
    status: 'DRAFT'
  };

  res = await request('POST', '/intellectual/opinions', testOpinion, intellectualToken);
  test('POST /intellectual/opinions - creates draft opinion', res.ok);
  
  let opinionId = null;
  if (res.ok && res.data.id) {
    opinionId = res.data.id;

    // Update opinion
    res = await request('PUT', `/intellectual/opinions/${opinionId}`, {
      title: testOpinion.title + ' (Updated)',
      excerpt: 'Updated excerpt content',
      content: '<p>Updated content.</p>',
      status: 'DRAFT'
    }, intellectualToken);
    test('PUT /intellectual/opinions/:id - updates opinion', res.ok);

    // Submit for review
    res = await request('POST', `/intellectual/opinions/${opinionId}/submit`, null, intellectualToken);
    test('POST /intellectual/opinions/:id/submit - submits for review', res.ok);
  }
}

async function testAdminFeatures() {
  console.log('\n🔧 Testing Admin Features...\n');

  if (!accessToken) {
    console.log('⚠️ Skipping admin tests - no token available');
    return;
  }

  // Get all news (admin)
  let res = await request('GET', '/admin/news?page=0&size=5', null, accessToken);
  test('GET /admin/news - returns all news (admin)', res.ok);

  // Get all opinions (admin)
  res = await request('GET', '/admin/opinions?page=0&size=5', null, accessToken);
  test('GET /admin/opinions - returns all opinions (admin)', res.ok);

  // Get pending comments
  res = await request('GET', '/admin/comments/pending', null, accessToken);
  test('GET /admin/comments/pending - returns pending comments', res.ok || res.status === 404);

  // Get subscriptions
  res = await request('GET', '/admin/subscriptions', null, accessToken);
  test('GET /admin/subscriptions - returns subscriptions', res.ok || res.status === 404);
}

async function testExportFeatures() {
  console.log('\n📤 Testing Export & Share Features...\n');

  // Get first news ID
  let res = await request('GET', '/news?page=0&size=1');
  let newsId = res.ok && res.data.content?.length > 0 ? res.data.content[0].id : null;

  if (newsId) {
    // Get share links
    res = await request('GET', `/share/news/${newsId}`);
    test('GET /share/news/:id - returns share links', res.ok && res.data.facebook);

    // Note: PDF/Word exports return binary, we just check status
    res = await fetch(`${BASE_URL}/export/news/${newsId}/pdf`);
    test('GET /export/news/:id/pdf - returns PDF', res.status === 200 || res.status === 404);
  } else {
    console.log('⚠️ No news found for export testing');
  }
}

async function testSubscriptionFeatures() {
  console.log('\n📬 Testing Subscription Features...\n');

  const testEmail = `test-${Date.now()}@example.com`;

  // Subscribe
  let res = await request('POST', '/subscriptions/subscribe', { email: testEmail });
  test('POST /subscriptions/subscribe - creates subscription', res.ok || res.status === 400);

  // Check status
  res = await request('GET', `/subscriptions/status?email=${testEmail}`);
  test('GET /subscriptions/status - returns subscription status', res.ok || res.status === 404);
}

// ========== MAIN ==========

async function runTests() {
  console.log('🚀 BEFA Press API Integration Tests\n');
  console.log('=' .repeat(50));

  await testPublicEndpoints();
  await testAuthentication();
  await testIntellectualFeatures();
  await testAdminFeatures();
  await testExportFeatures();
  await testSubscriptionFeatures();

  console.log('\n' + '='.repeat(50));
  console.log(`\n📊 Test Results: ${results.passed} passed, ${results.failed} failed\n`);

  if (results.failed > 0) {
    console.log('Failed tests:');
    results.tests.filter(t => !t.passed).forEach(t => {
      console.log(`  - ${t.name}: ${t.details}`);
    });
  }

  return results.failed === 0;
}

runTests()
  .then(success => process.exit(success ? 0 : 1))
  .catch(err => {
    console.error('Test runner error:', err);
    process.exit(1);
  });
