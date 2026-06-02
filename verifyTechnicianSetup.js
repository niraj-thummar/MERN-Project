require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./src/models/User');
const ServiceRequest = require('./src/models/ServiceRequest');
const ServiceRequestStatus = require('./src/models/ServiceRequestStatus');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/service-request-db';

async function verifyTechnicianSetup() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('✓ Connected to MongoDB\n');

    // Find technician
    const technician = await User.findOne({ email: 'tech@example.com' });
    if (!technician) {
      console.log('✗ Technician not found');
      process.exit(1);
    }
    console.log('✓ Found technician:', technician.email);
    console.log('  Name:', technician.name);
    console.log('  Role:', technician.role);
    console.log('  ID:', technician._id);

    // Find assigned requests
    const assignedRequests = await ServiceRequest.find({ 
      assignedToUserId: technician._id 
    })
      .populate('statusId')
      .populate('requestorId')
      .sort({ createdAt: -1 });

    console.log(`\n✓ Found ${assignedRequests.length} assigned requests:\n`);
    
    let approvedCount = 0;
    let pendingCount = 0;
    let rejectedCount = 0;

    assignedRequests.forEach((req, idx) => {
      console.log(`${idx + 1}. ${req.serviceRequestNo} - ${req.title}`);
      console.log(`   Approval Status: ${req.approvalStatus}`);
      console.log(`   Priority: ${req.priority}`);
      console.log(`   Status: ${req.statusId?.name || 'No Status'}`);
      console.log(`   Requestor: ${req.requestorId?.name || 'Unknown'}`);
      console.log('');

      if (req.approvalStatus === 'Approved') approvedCount++;
      if (req.approvalStatus === 'Pending') pendingCount++;
      if (req.approvalStatus === 'Rejected') rejectedCount++;
    });

    console.log('========== SUMMARY ==========');
    console.log('Total Assigned:', assignedRequests.length);
    console.log('Approved:', approvedCount);
    console.log('Pending:', pendingCount);
    console.log('Rejected:', rejectedCount);
    console.log('\n✓ Technician Dashboard setup is complete!');

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error('✗ Error:', error.message);
    process.exit(1);
  }
}

verifyTechnicianSetup();
