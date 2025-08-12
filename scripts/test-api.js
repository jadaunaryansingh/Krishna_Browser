#!/usr/bin/env node

/**
 * API Configuration Test Script
 * Tests all API endpoints to ensure proper configuration
 */

import fetch from 'node-fetch';

const BASE_URL = process.env.API_BASE_URL || 'http://localhost:8080';

const endpoints = [
  { path: '/health', method: 'GET', description: 'Health Check' },
  { path: '/health/ready', method: 'GET', description: 'Readiness Probe' },
  { path: '/health/live', method: 'GET', description: 'Liveness Probe' },
  { path: '/api/ping', method: 'GET', description: 'API Ping' },
  { path: '/api/demo', method: 'GET', description: 'Demo Endpoint' },
  { path: '/api/search/suggestions?q=test', method: 'GET', description: 'Search Suggestions' },
  { path: '/api/search/duckduckgo?q=test', method: 'GET', description: 'DuckDuckGo Search' },
];

async function testEndpoint(endpoint) {
  try {
    console.log(`🔍 Testing ${endpoint.description}...`);
    
    const response = await fetch(`${BASE_URL}${endpoint.path}`, {
      method: endpoint.method,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    const status = response.status;
    const isSuccess = status >= 200 && status < 300;
    
    if (isSuccess) {
      const data = await response.json();
      console.log(`✅ ${endpoint.description}: ${status} - ${JSON.stringify(data).substring(0, 100)}...`);
      return { success: true, status, data };
    } else {
      console.log(`❌ ${endpoint.description}: ${status} - ${response.statusText}`);
      return { success: false, status, error: response.statusText };
    }
  } catch (error) {
    console.log(`❌ ${endpoint.description}: ERROR - ${error.message}`);
    return { success: false, error: error.message };
  }
}

async function testAllEndpoints() {
  console.log('🚀 Testing KrugerX Browser API Configuration...\n');
  console.log(`📍 Base URL: ${BASE_URL}\n`);

  const results = [];
  
  for (const endpoint of endpoints) {
    const result = await testEndpoint(endpoint);
    results.push({ ...endpoint, ...result });
    
    // Small delay between requests
    await new Promise(resolve => setTimeout(resolve, 100));
  }

  // Summary
  console.log('\n' + '='.repeat(60));
  console.log('📊 API Configuration Test Results:');
  console.log('='.repeat(60));
  
  const successful = results.filter(r => r.success).length;
  const failed = results.filter(r => !r.success).length;
  
  console.log(`✅ Successful: ${successful}/${results.length}`);
  console.log(`❌ Failed: ${failed}/${results.length}`);
  
  if (failed > 0) {
    console.log('\n❌ Failed Endpoints:');
    results.filter(r => !r.success).forEach(r => {
      console.log(`   - ${r.description}: ${r.error || r.status}`);
    });
  }
  
  if (successful === results.length) {
    console.log('\n🎉 All API endpoints are working correctly!');
    console.log('✅ API configuration is properly set up.');
  } else {
    console.log('\n⚠️  Some API endpoints have issues.');
    console.log('Please check the server configuration and ensure the server is running.');
  }
  
  console.log('='.repeat(60));
}

// Run the test
testAllEndpoints().catch(console.error);
