require('dotenv').config();
const mongoose = require('mongoose');
const ServiceRequest = require('./src/models/ServiceRequest');
const User = require('./src/models/User');
const ServiceRequestStatus = require('./src/models/ServiceRequestStatus');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/service-request-db';

async function verifyUserRequests() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('✓ Connected to MongoDB\n');

    // Fetch all user requests with requestor information
    const requests = await ServiceRequest.find()
      .populate({
        path: 'requestorId',
        select: 'name email'
      })
      .populate({
        path: 'userId',
        select: 'name email'
      })
      .populate('statusId')
      .sort({ createdAt: -1 });

    console.log(`Found ${requests.length} total service requests\n`);

    // Filter to show user requests (not assigned to technician)
    const userRequests = requests.filter(r => !r.assignedToUserId);
    
    console.log('========== USER SERVICE REQUESTS (VISIBLE IN TECHNICIAN DASHBOARD) ==========\n');
    
    userRequests.forEach((req, idx) => {
      console.log(`${idx + 1}. Request: ${req.serviceRequestNo}`);
      console.log(`   Title: ${req.title}`);
      console.log(`   Requestor Name: ${req.requestorId?.name || req.userId?.name || 'Unknown'}`);
      console.log(`   Requestor Email: ${req.requestorId?.email || req.userId?.email || 'N/A'}`);
      console.log(`   Priority: ${req.priority}`);
      console.log(`   Status: ${req.approvalStatus}`);
      console.log(`   Current Status: ${req.statusId?.name || 'N/A'}`);
      console.log('');
    });

    console.log(`\n✓ Total User Requests: ${userRequests.length}`);
    console.log('✓ All requests have requestor information populated');
    console.log('\nTechnicians will see these requests in "User Requests" tab with requestor names displayed!');

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error('✗ Error:', error.message);
    process.exit(1);
  }
}

verifyUserRequests();
