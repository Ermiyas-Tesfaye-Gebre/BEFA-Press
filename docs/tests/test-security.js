#!/usr/bin/env node
/**
 * BEFA Press - Security Test Suite
 * 
 * Tests security aspects: authentication, authorization, input validation.
 * Run with: node test-security.js
 */

const BASE_URL = 'http://localhost:9090/api/v1';

const results = { passed: 0, failed: 0, tests: [] };

async function request(method, endpoint, data = null, token = null, headers = {}) {
  const url = `${BASE_URL}${endpoint}`;
  const defaultHeaders = { 'Content-Type': 'application/json', ...headers };
  if (token) defaultHeaders['Authorization'] = `Bearer ${token}`;
  
  const options = { method, headers: defaultHeaders };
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

// ========== SECURITY TESTS ==========

async function testAuthenticationSecurity() {
  console.log('\n🔐 Authentication Security Tests\n');

  // Invalid credentials
  let res = await request('POST', '/auth/login', {
    email: 'admin@befapress.com',
    password: 'WrongPassword123'
  });
  test('Rejects invalid password', res.status === 401 || res.status === 400);

  // Non-existent user
  res = await request('POST', '/auth/login', {
    email: 'nonexistent@example.com',
    password: 'SomePassword123'
  });
  test('Rejects non-existent user', res.status === 401 || res.status === 400 || res.status === 404);

  // Empty credentials
  res = await request('POST', '/auth/login', {
    email: '',
    password: ''
  });
  test('Rejects empty credentials', !res.ok);

  // Invalid token format
  res = await request('GET', '/auth/profile', null, 'invalid-token-format');
  test('Rejects invalid token format', res.status === 401 || res.status === 403);

  // Expired/fake JWT
  const fakeJwt = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ0ZXN0IiwiZXhwIjoxfQ.fake';
  res = await request('GET', '/auth/profile', null, fakeJwt);
  test('Rejects fake/expired JWT', res.status === 401 || res.status === 403);
}

async function testAuthorizationSecurity() {
  console.log('\n🛡️ Authorization Security Tests\n');

  // Get intellectual token
  let res = await request('POST', '/auth/login', {
    email: 'intellectual@befapress.com',
    password: 'Writer@123'
  });
  const intellectualToken = res.ok ? res.data.accessToken : null;

  // Get admin token
  res = await request('POST', '/auth/login', {
    email: 'admin@befapress.com',
    password: 'Admin@123'
  });
  const adminToken = res.ok ? res.data.accessToken : null;

  // Test role-based access
  
  // Intellectual should NOT access admin endpoints
  if (intellectualToken) {
    res = await request('GET', '/admin/news', null, intellectualToken);
    test('Intellectual cannot access /admin/news', res.status === 403);

    res = await request('DELETE', '/admin/categories/1', null, intellectualToken);
    test('Intellectual cannot delete categories', res.status === 403);

    res = await request('PUT', '/admin/opinions/1/approve', null, intellectualToken);
    test('Intellectual cannot approve opinions', res.status === 403);
  }

  // Unauthenticated should NOT access protected endpoints
  res = await request('GET', '/intellectual/opinions');
  test('Unauthenticated cannot access /intellectual/opinions', res.status === 401 || res.status === 403);

  res = await request('POST', '/intellectual/opinions', { title: 'Test' });
  test('Unauthenticated cannot create opinions', res.status === 401 || res.status === 403);

  res = await request('GET', '/admin/users');
  test('Unauthenticated cannot access /admin/users', res.status === 401 || res.status === 403);
}

async function testInputValidation() {
  console.log('\n📝 Input Validation Tests\n');

  // Get admin token for testing
  let res = await request('POST', '/auth/login', {
    email: 'intellectual@befapress.com',
    password: 'Writer@123'
  });
  const token = res.ok ? res.data.accessToken : null;

  if (!token) {
    console.log('  ⚠️ No token available for input validation tests');
    return;
  }

  // Test missing required fields
  res = await request('POST', '/intellectual/opinions', {
    // Missing title, content
    excerpt: 'Just an excerpt'
  }, token);
  test('Rejects opinion without title', !res.ok || res.status === 400);

  // Test SQL injection attempt in search
  res = await request('GET', '/news?search=\'; DROP TABLE news; --');
  test('SQL injection in search is handled', res.ok && !res.data.error?.includes('SQL'));

  // Test XSS in opinion content (server should sanitize or escape)
  res = await request('POST', '/intellectual/opinions', {
    title: 'XSS Test',
    slug: `xss-test-${Date.now()}`,
    excerpt: '<script>alert("xss")</script>',
    content: '<img src=x onerror=alert(1)>',
    status: 'DRAFT'
  }, token);
  // Should either reject or sanitize
  test('XSS content is handled (created or rejected)', res.status === 200 || res.status === 400);

  // Test very long input
  const longString = 'A'.repeat(10000);
  res = await request('POST', '/intellectual/opinions', {
    title: longString,
    slug: `long-test-${Date.now()}`,
    excerpt: 'Test',
    content: 'Test',
    status: 'DRAFT'
  }, token);
  test('Handles very long title input', res.status !== 500);
}

async function testRateLimiting() {
  console.log('\n⏱️ Rate Limiting Tests\n');

  // Make many rapid requests
  const requests = [];
  for (let i = 0; i < 20; i++) {
    requests.push(request('GET', '/news?page=0&size=1'));
  }

  const responses = await Promise.all(requests);
  const successCount = responses.filter(r => r.ok).length;
  
  // Note: Rate limiting may or may not be implemented
  test('Handles rapid requests (no 500 errors)', 
    responses.every(r => r.status !== 500),
    `${successCount}/20 succeeded`
  );
}

async function testCSRFProtection() {
  console.log('\n🔒 CSRF & Header Security Tests\n');

  // Check CORS headers (on preflight or actual response)
  let res = await fetch(`${BASE_URL}/news`, { method: 'OPTIONS' });
  test('OPTIONS request does not error', res.status !== 500);

  // Check that API requires proper Content-Type
  res = await request('POST', '/auth/login', {
    email: 'admin@befapress.com',
    password: 'Admin@123'
  });
  test('Accepts proper JSON content-type', res.ok);
}

async function testSensitiveDataExposure() {
  console.log('\n🔍 Sensitive Data Exposure Tests\n');

  // Login and check response doesn't include password
  let res = await request('POST', '/auth/login', {
    email: 'admin@befapress.com',
    password: 'Admin@123'
  });

  if (res.ok) {
    const responseStr = JSON.stringify(res.data);
    test('Login response does not contain password', 
      !responseStr.includes('Admin@123') && !responseStr.includes('password_hash'));

    // Check profile doesn't expose sensitive fields
    const profileRes = await request('GET', '/auth/profile', null, res.data.accessToken);
    if (profileRes.ok) {
      const profileStr = JSON.stringify(profileRes.data);
      test('Profile does not expose password hash', 
        !profileStr.includes('password_hash') && !profileStr.includes('passwordHash'));
    }
  }

  // Check error messages don't expose sensitive info
  res = await request('GET', '/news/99999999');
  test('404 error does not expose internal details', 
    !res.data?.error?.includes('SQL') && !res.data?.error?.includes('Exception'));
}

// ========== MAIN ==========

async function runTests() {
  console.log('🔒 BEFA Press Security Tests\n');
  console.log('='.repeat(50));

  await testAuthenticationSecurity();
  await testAuthorizationSecurity();
  await testInputValidation();
  await testRateLimiting();
  await testCSRFProtection();
  await testSensitiveDataExposure();

  console.log('\n' + '='.repeat(50));
  console.log(`\n📊 Security Results: ${results.passed} passed, ${results.failed} failed\n`);

  if (results.failed > 0) {
    console.log('⚠️ Failed security tests (review required):');
    results.tests.filter(t => !t.passed).forEach(t => {
      console.log(`  - ${t.name}: ${t.details}`);
    });
  }

  return results.failed === 0;
}

runTests()
  .then(success => process.exit(success ? 0 : 1))
  .catch(err => {
    console.error('Security test error:', err);
    process.exit(1);
  });
