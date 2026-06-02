// Test the API endpoint
async function testAPI() {
  try {
    console.log('Testing /service-requests endpoint...\n');
    
    const response = await fetch('http://localhost:5000/api/service-requests?t=' + Date.now(), {
      headers: {
        'Cache-Control': 'no-cache, no-store, must-revalidate'
      }
    });

    const data = await response.json();
    
    console.log('Response Status:', response.status);
    console.log('Response Success:', data.success);
    console.log('Number of requests:', data.data?.length || 0);
    
    if (data.data && data.data.length > 0) {
      console.log('\n=== First Request ===');
      const req = data.data[0];
      console.log('Request No:', req.serviceRequestNo);
      console.log('Title:', req.title);
      console.log('Approval Status:', req.approvalStatus);
      console.log('Priority Level:', req.priorityLevel);
      
      // Check for rejected requests
      const rejectedReqs = data.data.filter(r => r.approvalStatus === 'Rejected');
      console.log('\n=== Rejection Status ===');
      console.log('Total Rejected:', rejectedReqs.length);
      if (rejectedReqs.length > 0) {
        console.log('First Rejected:', rejectedReqs[0].serviceRequestNo);
        console.log('Reason:', rejectedReqs[0].approvalRemark);
      }
    } else {
      console.log('No requests found'); 
    }
  } catch (error) {
    console.error('Error:', error.message);
  }
}

testAPI();

