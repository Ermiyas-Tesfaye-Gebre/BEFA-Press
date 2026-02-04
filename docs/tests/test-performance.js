#!/usr/bin/env node
/**
 * BEFA Press - Performance Test Suite
 * 
 * Tests response times, load handling, and throughput.
 * Run with: node test-performance.js
 */

const BASE_URL = 'http://localhost:9090/api/v1';

const results = {
  endpoints: [],
  summary: {}
};

// Helper to measure response time
async function timedRequest(method, endpoint, data = null, token = null) {
  const url = `${BASE_URL}${endpoint}`;
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  
  const options = { method, headers };
  if (data && (method === 'POST' || method === 'PUT')) {
    options.body = JSON.stringify(data);
  }

  const start = performance.now();
  try {
    const response = await fetch(url, options);
    const end = performance.now();
    await response.text(); // Consume body
    return {
      status: response.status,
      ok: response.ok,
      time: end - start,
      error: null
    };
  } catch (error) {
    const end = performance.now();
    return {
      status: 0,
      ok: false,
      time: end - start,
      error: error.message
    };
  }
}

// Run multiple requests and calculate stats
async function benchmark(name, method, endpoint, iterations = 10, token = null) {
  const times = [];
  let successes = 0;
  let failures = 0;

  for (let i = 0; i < iterations; i++) {
    const result = await timedRequest(method, endpoint, null, token);
    times.push(result.time);
    if (result.ok) successes++;
    else failures++;
  }

  times.sort((a, b) => a - b);
  const stats = {
    name,
    endpoint,
    iterations,
    successes,
    failures,
    min: times[0].toFixed(2),
    max: times[times.length - 1].toFixed(2),
    avg: (times.reduce((a, b) => a + b, 0) / times.length).toFixed(2),
    p50: times[Math.floor(times.length * 0.5)].toFixed(2),
    p95: times[Math.floor(times.length * 0.95)].toFixed(2),
    p99: times[Math.floor(times.length * 0.99)].toFixed(2)
  };

  results.endpoints.push(stats);
  
  const status = parseFloat(stats.avg) < 500 ? '✅' : parseFloat(stats.avg) < 1000 ? '⚠️' : '❌';
  console.log(`${status} ${name}: avg=${stats.avg}ms, p95=${stats.p95}ms, min=${stats.min}ms, max=${stats.max}ms`);
  
  return stats;
}

// Concurrent load test
async function loadTest(name, method, endpoint, concurrent = 10, total = 50, token = null) {
  console.log(`\n⚡ Load Test: ${concurrent} concurrent, ${total} total requests`);
  
  const times = [];
  let successes = 0;
  let failures = 0;
  
  const start = performance.now();
  
  // Process in batches
  const batches = Math.ceil(total / concurrent);
  for (let batch = 0; batch < batches; batch++) {
    const batchSize = Math.min(concurrent, total - batch * concurrent);
    const promises = [];
    
    for (let i = 0; i < batchSize; i++) {
      promises.push(timedRequest(method, endpoint, null, token));
    }
    
    const batchResults = await Promise.all(promises);
    batchResults.forEach(r => {
      times.push(r.time);
      if (r.ok) successes++;
      else failures++;
    });
  }
  
  const totalTime = performance.now() - start;
  const throughput = (successes / (totalTime / 1000)).toFixed(2);
  
  times.sort((a, b) => a - b);
  
  console.log(`   Completed: ${successes}/${total} succeeded`);
  console.log(`   Throughput: ${throughput} req/s`);
  console.log(`   Response times: avg=${(times.reduce((a, b) => a + b, 0) / times.length).toFixed(2)}ms, p95=${times[Math.floor(times.length * 0.95)].toFixed(2)}ms`);
  
  return {
    name,
    concurrent,
    total,
    successes,
    failures,
    totalTime: totalTime.toFixed(2),
    throughput,
    avgTime: (times.reduce((a, b) => a + b, 0) / times.length).toFixed(2)
  };
}

// ========== PERFORMANCE TESTS ==========

async function testPublicEndpoints() {
  console.log('\n📊 Public Endpoint Performance (10 iterations each)\n');

  await benchmark('GET /news (list)', 'GET', '/news?page=0&size=10');
  await benchmark('GET /news/breaking', 'GET', '/news/breaking?limit=5');
  await benchmark('GET /news/featured', 'GET', '/news/featured');
  await benchmark('GET /news/trending', 'GET', '/news/trending?limit=10');
  await benchmark('GET /categories', 'GET', '/categories');
  await benchmark('GET /opinions', 'GET', '/opinions?page=0&size=10');
  await benchmark('GET /opinions/featured', 'GET', '/opinions/featured');
}

async function testAuthentication() {
  console.log('\n🔐 Authentication Performance\n');

  await benchmark('POST /auth/login', 'POST', '/auth/login', 5);
  
  // Get token for authenticated tests
  const res = await timedRequest('POST', '/auth/login', {
    email: 'admin@befapress.com',
    password: 'Admin@123'
  });
  
  if (res.ok) {
    // We can't easily get the token from timedRequest, so we'll do a separate call
    const tokenRes = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'admin@befapress.com',
        password: 'Admin@123'
      })
    });
    const tokenData = await tokenRes.json();
    
    if (tokenData.accessToken) {
      await benchmark('GET /auth/profile', 'GET', '/auth/profile', 10, tokenData.accessToken);
      await benchmark('GET /admin/news', 'GET', '/admin/news?page=0&size=5', 10, tokenData.accessToken);
      return tokenData.accessToken;
    }
  }
  return null;
}

async function testLoadCapacity(token) {
  console.log('\n🔥 Load Capacity Tests\n');

  // Light load - 5 concurrent
  await loadTest('GET /news (light load)', 'GET', '/news?page=0&size=5', 5, 25);

  // Medium load - 10 concurrent
  await loadTest('GET /news (medium load)', 'GET', '/news?page=0&size=5', 10, 50);

  // Heavy load - 20 concurrent
  await loadTest('GET /news (heavy load)', 'GET', '/news?page=0&size=5', 20, 100);

  // Mixed endpoints
  console.log('\n📈 Mixed Endpoint Load\n');
  
  const endpoints = [
    '/news?page=0&size=5',
    '/opinions?page=0&size=5',
    '/categories',
    '/news/featured',
    '/opinions/featured'
  ];

  const start = performance.now();
  const promises = [];
  
  for (let i = 0; i < 50; i++) {
    const endpoint = endpoints[i % endpoints.length];
    promises.push(timedRequest('GET', endpoint));
  }
  
  const results = await Promise.all(promises);
  const successes = results.filter(r => r.ok).length;
  const totalTime = performance.now() - start;
  
  console.log(`   Mixed 50 requests: ${successes}/50 succeeded in ${totalTime.toFixed(2)}ms`);
  console.log(`   Throughput: ${(successes / (totalTime / 1000)).toFixed(2)} req/s`);
}

// ========== MAIN ==========

async function runTests() {
  console.log('⚡ BEFA Press Performance Tests\n');
  console.log('='.repeat(60));
  console.log('Response time thresholds: ✅ <500ms | ⚠️ 500-1000ms | ❌ >1000ms');
  console.log('='.repeat(60));

  await testPublicEndpoints();
  const token = await testAuthentication();
  await testLoadCapacity(token);

  console.log('\n' + '='.repeat(60));
  console.log('\n📊 Performance Summary\n');
  
  const avgTimes = results.endpoints.map(e => parseFloat(e.avg));
  const overallAvg = (avgTimes.reduce((a, b) => a + b, 0) / avgTimes.length).toFixed(2);
  const slowEndpoints = results.endpoints.filter(e => parseFloat(e.avg) > 500);
  
  console.log(`Total endpoints tested: ${results.endpoints.length}`);
  console.log(`Overall average response time: ${overallAvg}ms`);
  console.log(`Endpoints > 500ms: ${slowEndpoints.length}`);
  
  if (slowEndpoints.length > 0) {
    console.log('\n⚠️ Slow endpoints (>500ms avg):');
    slowEndpoints.forEach(e => {
      console.log(`  - ${e.name}: ${e.avg}ms`);
    });
  } else {
    console.log('\n✅ All endpoints respond within acceptable thresholds!');
  }

  return slowEndpoints.length === 0;
}

runTests()
  .then(success => {
    console.log('\n');
    process.exit(success ? 0 : 1);
  })
  .catch(err => {
    console.error('Performance test error:', err);
    process.exit(1);
  });
