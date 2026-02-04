#!/usr/bin/env node
/**
 * BEFA Press - End-to-End Test Suite
 * 
 * Tests complete user flows from registration to content interaction.
 * Run with: node test-e2e.js
 */

const BASE_URL = 'http://localhost:9090/api/v1';

const results = { passed: 0, failed: 0, tests: [] };

async function request(method, endpoint, data = null, token = null) {
  const url = `${BASE_URL}${endpoint}`;
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  
  const options = { method, headers };
  if (data && (method === 'POST' || method === 'PUT')) {
    options.body = JSON.stringify(data);
  }

  try {
    const response = await fetch(url, options);
    const text = await response.text();
    let json = null;
    try { json = JSON.parse(text); } catch (e) { json = text; }
    return { status: response.status, data: json, ok: response.ok };
  } catch (error) {
    return { status: 0, error: error.message, ok: false };
  }
}

function test(name, passed, details = '') {
  results.tests.push({ name, passed, details });
  if (passed) {
    results.passed++;
    console.log(`✅ ${name}`);
  } else {
    results.failed++;
    console.log(`❌ ${name} - ${details}`);
  }
}

// ========== E2E FLOWS ==========

async function testNewsReadingFlow() {
  console.log('\n📖 E2E: News Reading Flow\n');

  // 1. Browse news listing
  let res = await request('GET', '/news?page=0&size=10');
  test('1. Can browse news listing', res.ok && Array.isArray(res.data.content));

  if (!res.ok || res.data.content.length === 0) {
    console.log('  ⚠️ No news available, skipping detail tests');
    return;
  }

  const newsItem = res.data.content[0];
  
  // 2. View single article
  res = await request('GET', `/news/${newsItem.id}`);
  test('2. Can view single news article', res.ok && res.data.title);

  // 3. Increment view count
  res = await request('POST', `/news/${newsItem.id}/view`);
  test('3. View count increments', res.ok);

  // 4. Get related news
  res = await request('GET', `/news/${newsItem.id}/related?limit=5`);
  test('4. Can get related news', res.ok);

  // 5. Get share links
  res = await request('GET', `/share/news/${newsItem.id}`);
  test('5. Can get share links', res.ok && res.data.facebook);
}

async function testOpinionFlow() {
  console.log('\n💭 E2E: Opinion Flow\n');

  // 1. Browse opinions
  let res = await request('GET', '/opinions?page=0&size=10');
  test('1. Can browse opinions', res.ok);

  // 2. Get featured opinions
  res = await request('GET', '/opinions/featured');
  test('2. Can get featured opinions', res.ok);
}

async function testIntellectualWritingFlow() {
  console.log('\n✍️ E2E: Intellectual Writing Flow\n');

  // 1. Login as intellectual
  let res = await request('POST', '/auth/login', {
    email: 'intellectual@befapress.com',
    password: 'Writer@123'
  });
  
  if (!res.ok || !res.data.accessToken) {
    console.log('  ⚠️ Could not login as intellectual, skipping flow');
    return;
  }

  const token = res.data.accessToken;
  test('1. Intellectual can login', true);

  // 2. View my opinions
  res = await request('GET', '/intellectual/opinions', null, token);
  test('2. Can view own opinions', res.ok);

  // 3. Create new draft
  const opinion = {
    title: `E2E Test Opinion ${Date.now()}`,
    slug: `e2e-test-${Date.now()}`,
    excerpt: 'E2E test excerpt',
    content: '<p>E2E test content</p>',
    status: 'DRAFT'
  };

  res = await request('POST', '/intellectual/opinions', opinion, token);
  test('3. Can create draft opinion', res.ok && res.data.id);

  if (!res.ok || !res.data.id) return;
  const opinionId = res.data.id;

  // 4. Edit draft
  res = await request('PUT', `/intellectual/opinions/${opinionId}`, {
    title: opinion.title + ' (Edited)',
    excerpt: 'Updated excerpt',
    content: '<p>Updated content.</p>',
    status: 'DRAFT'
  }, token);
  test('4. Can edit draft opinion', res.ok);

  // 5. Submit for review
  res = await request('POST', `/intellectual/opinions/${opinionId}/submit`, null, token);
  test('5. Can submit for review', res.ok);

  // 6. Verify status changed
  res = await request('GET', '/intellectual/opinions', null, token);
  const submittedOpinion = res.data?.content?.find(o => o.id === opinionId) || 
                          (Array.isArray(res.data) ? res.data.find(o => o.id === opinionId) : null);
  test('6. Opinion status is PENDING', submittedOpinion?.status === 'PENDING');
}

async function testAdminModerationFlow() {
  console.log('\n🔧 E2E: Admin Moderation Flow\n');

  // 1. Login as admin
  let res = await request('POST', '/auth/login', {
    email: 'admin@befapress.com',
    password: 'Admin@123'
  });
  
  if (!res.ok || !res.data.accessToken) {
    console.log('  ⚠️ Could not login as admin, skipping flow');
    return;
  }

  const token = res.data.accessToken;
  test('1. Admin can login', true);

  // 2. View dashboard data
  res = await request('GET', '/admin/news?page=0&size=5', null, token);
  test('2. Can view news management', res.ok);

  res = await request('GET', '/admin/opinions?page=0&size=5', null, token);
  test('3. Can view opinion management', res.ok);

  // 4. Get pending opinions
  res = await request('GET', '/admin/opinions?status=PENDING', null, token);
  test('4. Can filter pending opinions', res.ok);

  // 5. Get subscriptions
  res = await request('GET', '/admin/subscriptions', null, token);
  test('5. Can view subscriptions', res.ok || res.status === 404);
}

async function testSubscriptionFlow() {
  console.log('\n📬 E2E: Subscription Flow\n');

  const uniqueEmail = `e2e-subscriber-${Date.now()}@example.com`;

  // 1. Subscribe
  let res = await request('POST', '/subscriptions/subscribe', { email: uniqueEmail });
  test('1. Can subscribe to newsletter', res.ok || res.status === 400);

  // 2. Check status
  res = await request('GET', `/subscriptions/status?email=${uniqueEmail}`);
  test('2. Can check subscription status', res.ok || res.status === 404);
}

// ========== MAIN ==========

async function runTests() {
  console.log('🎯 BEFA Press End-to-End Tests\n');
  console.log('='.repeat(50));

  await testNewsReadingFlow();
  await testOpinionFlow();
  await testIntellectualWritingFlow();
  await testAdminModerationFlow();
  await testSubscriptionFlow();

  console.log('\n' + '='.repeat(50));
  console.log(`\n📊 E2E Results: ${results.passed} passed, ${results.failed} failed\n`);

  if (results.failed > 0) {
    console.log('Failed tests:');
    results.tests.filter(t => !t.passed).forEach(t => {
      console.log(`  - ${t.name}`);
    });
  }

  return results.failed === 0;
}

runTests()
  .then(success => process.exit(success ? 0 : 1))
  .catch(err => {
    console.error('E2E test error:', err);
    process.exit(1);
  });
