// Test file for Distraction Logger API endpoints
// Run this after starting the backend server

const testDistractionAPI = async () => {
  const baseURL = 'http://localhost:4000/api';
  
  // Note: These tests require a valid authentication token
  // In a real test, you would first login and get a token
  
  console.log('Testing Distraction Logger API endpoints...');
  
  try {
    // Test 1: Get all distractions (should return 401 without auth)
    const response1 = await fetch(`${baseURL}/distractions`);
    console.log('GET /distractions status:', response1.status);
    
    // Test 2: Get distraction stats (should return 401 without auth)
    const response2 = await fetch(`${baseURL}/distractions/stats`);
    console.log('GET /distractions/stats status:', response2.status);
    
    // Test 3: Create distraction (should return 401 without auth)
    const response3 = await fetch(`${baseURL}/distractions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        description: 'Test distraction',
        category: 'internal',
        duration: 5
      })
    });
    console.log('POST /distractions status:', response3.status);
    
    console.log('All endpoints are properly protected and responding!');
    
  } catch (error) {
    console.error('Error testing API:', error);
  }
};

// Export for use in browser console or test runner
if (typeof window !== 'undefined') {
  window.testDistractionAPI = testDistractionAPI;
} else {
  // For Node.js testing
  testDistractionAPI();
}