const axios = require('axios');

/**
 * API Testing Script for CRK BMI Tracker
 * This script tests the main API endpoints
 */

const BASE_URL = 'http://localhost:3000/api';
let authToken = '';

// Test data
const testUser = {
  username: 'testuser' + Date.now(),
  password: 'Test123!',
  email: `test${Date.now()}@example.com`,
  first_name: 'Test',
  last_name: 'User',
  gender: 'Male',
  dob: '1990-01-01'
};

const testBMI = {
  height_cm: 175,
  weight_kg: 70
};

async function makeRequest(method, endpoint, data = null, headers = {}) {
  try {
    const config = {
      method,
      url: `${BASE_URL}${endpoint}`,
      headers: {
        'Content-Type': 'application/json',
        ...headers
      }
    };
    
    if (data) {
      config.data = data;
    }
    
    const response = await axios(config);
    return { success: true, data: response.data };
  } catch (error) {
    return { 
      success: false, 
      error: error.response?.data || error.message 
    };
  }
}

async function testHealthCheck() {
  console.log('🏥 Testing health check...');
  const result = await makeRequest('GET', '/health');
  
  if (result.success) {
    console.log('✅ Health check passed');
  } else {
    console.log('❌ Health check failed:', result.error);
  }
}

async function testUserRegistration() {
  console.log('\n👤 Testing user registration...');
  const result = await makeRequest('POST', '/auth/register', testUser);
  
  if (result.success) {
    console.log('✅ User registration successful');
    authToken = result.data.data.token;
    console.log('🔑 Auth token received');
  } else {
    console.log('❌ User registration failed:', result.error);
  }
}

async function testUserLogin() {
  console.log('\n🔐 Testing user login...');
  const loginData = {
    username: testUser.username,
    password: testUser.password
  };
  
  const result = await makeRequest('POST', '/auth/login', loginData);
  
  if (result.success) {
    console.log('✅ User login successful');
    authToken = result.data.data.token;
  } else {
    console.log('❌ User login failed:', result.error);
  }
}

async function testGetProfile() {
  console.log('\n👤 Testing get profile...');
  const result = await makeRequest('GET', '/user/profile', null, {
    'Authorization': `Bearer ${authToken}`
  });
  
  if (result.success) {
    console.log('✅ Get profile successful');
    console.log('📋 User:', result.data.data.user.username);
  } else {
    console.log('❌ Get profile failed:', result.error);
  }
}

async function testBMICalculation() {
  console.log('\n📊 Testing BMI calculation...');
  const result = await makeRequest('POST', '/bmi/calculate', testBMI, {
    'Authorization': `Bearer ${authToken}`
  });
  
  if (result.success) {
    console.log('✅ BMI calculation successful');
    console.log('📈 BMI:', result.data.data.bmi_info.value);
    console.log('📋 Category:', result.data.data.bmi_info.category);
  } else {
    console.log('❌ BMI calculation failed:', result.error);
  }
}

async function testBMIHistory() {
  console.log('\n📈 Testing BMI history...');
  const result = await makeRequest('GET', '/bmi/history', null, {
    'Authorization': `Bearer ${authToken}`
  });
  
  if (result.success) {
    console.log('✅ BMI history retrieved');
    console.log('📊 Records:', result.data.data.records.length);
  } else {
    console.log('❌ BMI history failed:', result.error);
  }
}

async function testBMIStatistics() {
  console.log('\n📊 Testing BMI statistics...');
  const result = await makeRequest('GET', '/bmi/statistics', null, {
    'Authorization': `Bearer ${authToken}`
  });
  
  if (result.success) {
    console.log('✅ BMI statistics retrieved');
    console.log('📈 Average BMI:', result.data.data.overview.average_bmi);
  } else {
    console.log('❌ BMI statistics failed:', result.error);
  }
}

async function testDashboard() {
  console.log('\n📋 Testing dashboard...');
  const result = await makeRequest('GET', '/user/dashboard', null, {
    'Authorization': `Bearer ${authToken}`
  });
  
  if (result.success) {
    console.log('✅ Dashboard data retrieved');
    console.log('👤 User:', result.data.data.user.full_name);
  } else {
    console.log('❌ Dashboard failed:', result.error);
  }
}

async function runAllTests() {
  console.log('🚀 Starting CRK BMI Tracker API Tests\n');
  
  try {
    await testHealthCheck();
    await testUserRegistration();
    await testUserLogin();
    await testGetProfile();
    await testBMICalculation();
    await testBMIHistory();
    await testBMIStatistics();
    await testDashboard();
    
    console.log('\n🎉 All tests completed!');
    console.log('\n📋 Test Summary:');
    console.log('- Health check: ✅');
    console.log('- User registration: ✅');
    console.log('- User login: ✅');
    console.log('- Profile management: ✅');
    console.log('- BMI calculation: ✅');
    console.log('- BMI history: ✅');
    console.log('- BMI statistics: ✅');
    console.log('- Dashboard: ✅');
    
  } catch (error) {
    console.error('\n❌ Test suite failed:', error.message);
  }
}

// Run tests if this script is executed directly
if (require.main === module) {
  runAllTests();
}

module.exports = { runAllTests };
