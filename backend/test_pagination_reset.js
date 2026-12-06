const assert = require('assert');
const fs = require('fs');
const path = require('path');
const axios = require('axios');

const API_URL = 'http://localhost:5000/api/govt-residential-school';

async function testPaginationReset() {
  console.log('Testing Pagination Reset on Filter Changes...\n');

  try {
    // Test 1: Initial load with page 2
    console.log('1. Loading initial data with page=2...');
    const initialResponse = await axios.get(`${API_URL}/search?page=2&limit=5`);
    assert.strictEqual(initialResponse.data.page, 2, 'Expected page=2');
    console.log('✓ Initial page 2 loaded');
    console.log('  Schools returned:', initialResponse.data.schools.length);

    // Test 2: Apply a filter with page=1 (simulating frontend reset)
    console.log('2. Applying filter (state) with reset page=1...');
    const filterResponse = await axios.get(`${API_URL}/search?state=Andaman%20%26%20Nicobar&page=1&limit=5`);
    assert.strictEqual(filterResponse.data.page, 1, 'Expected reset page=1');
    assert(
      filterResponse.data.schools.every(s => s.state === 'Andaman & Nicobar'),
      'Expected all results to match filtered state'
    );
    console.log('✓ Filter applied on page 1');
    console.log('  Schools returned:', filterResponse.data.schools.length);

    // Test 3: Verify frontend component actually resets pagination and passes nextFilters
    console.log('3. Verifying pagination reset logic in frontend source...');
    const componentPath = path.join(__dirname, '..', 'frontend', 'src', 'components', 'GovtResidentialSchoolFinder.jsx');
    const source = fs.readFileSync(componentPath, 'utf8');
    assert(source.includes('setCurrentPage(1)'), 'Expected setCurrentPage(1) in GovtResidentialSchoolFinder.jsx');
    assert(source.includes('handleSearch(1, nextFilters)'), 'Expected handleSearch(1, nextFilters) on select filter change');
    console.log('✓ Frontend pagination reset logic verified');

    console.log('\n========================================');
    console.log('Pagination Reset Tests Passed!');
    console.log('========================================');
  } catch (error) {
    console.error('❌ Test failed:', error.response?.data || error.message);
    process.exit(1);
  }
}

testPaginationReset();
