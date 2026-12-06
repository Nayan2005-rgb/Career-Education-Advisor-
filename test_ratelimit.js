const axios = require('axios');

const API_URL = 'http://localhost:5000/api';

async function testRateLimiting() {
  console.log('Testing Rate Limiting...\n');

  try {
    const timestamp = Date.now();
    const testEmail = `ratelimit${timestamp}@example.com`;

    // Test 1: Login rate limiting (5 attempts per 15 minutes)
    console.log('1. Testing login rate limiting (5 allowed attempts)...');
    let loginAttemptsBeforeLimit = 0;
    let loginRateLimited = false;
    for (let i = 1; i <= 7; i++) {
      try {
        await axios.post(`${API_URL}/auth/login`, {
          email: testEmail,
          password: 'wrongpassword'
        });
        loginAttemptsBeforeLimit++;
      } catch (error) {
        if (error.response && error.response.status === 429) {
          console.log(`  Attempt ${i}: Rate limited (429 Too Many Requests)`);
          loginRateLimited = true;
          break;
        }
        loginAttemptsBeforeLimit++;
      }
    }

    if (!loginRateLimited || loginAttemptsBeforeLimit > 5) {
      console.log(`✗ SECURITY ISSUE: Login rate limiting failed (limited=${loginRateLimited}, attempts=${loginAttemptsBeforeLimit})`);
      process.exit(1);
    }
    console.log('✓ Login rate limiting working correctly\n');

    // Test 2: Registration rate limiting (3 attempts per hour)
    console.log('2. Testing registration rate limiting (3 allowed attempts)...');
    let regAttemptsBeforeLimit = 0;
    let registerRateLimited = false;
    for (let i = 1; i <= 5; i++) {
      try {
        await axios.post(`${API_URL}/auth/register`, {
          name: `Test User ${i}`,
          email: `ratelimit${timestamp}${i}@example.com`,
          password: 'SecurePass123',
          grade: '12th'
        });
        regAttemptsBeforeLimit++;
      } catch (error) {
        if (error.response && error.response.status === 429) {
          console.log(`  Attempt ${i}: Rate limited (429 Too Many Requests)`);
          registerRateLimited = true;
          break;
        }
        regAttemptsBeforeLimit++;
      }
    }

    if (!registerRateLimited || regAttemptsBeforeLimit > 3) {
      console.log(`✗ SECURITY ISSUE: Registration rate limiting failed (limited=${registerRateLimited}, attempts=${regAttemptsBeforeLimit})`);
      process.exit(1);
    }
    console.log('✓ Registration rate limiting working correctly\n');

    console.log('========================================');
    console.log('All rate limiting tests passed!');
    console.log('========================================');

  } catch (error) {
    console.error('❌ Rate limiting test failed:', error.response?.data || error.message);
    process.exit(1);
  }
}

testRateLimiting();
