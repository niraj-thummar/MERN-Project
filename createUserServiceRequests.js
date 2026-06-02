require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./src/models/User');
const ServiceRequest = require('./src/models/ServiceRequest');
const ServiceRequestStatus = require('./src/models/ServiceRequestStatus');
const ServiceDept = require('./src/models/ServiceDept');
const Campus = require('./src/models/Campus');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/service-request-db';

async function createUserServiceRequests() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('✓ Connected to MongoDB\n');

    // Get or create requestor user
    let requestor = await User.findOne({ email: 'user@example.com' });
    if (!requestor) {
      requestor = await User.create({
        name: 'Test Requestor',
        email: 'user@example.com',
        password: 'user123',
        role: 'REQUESTOR'
      });
      console.log('✓ Created requestor user');
    } else {
      console.log('✓ Found requestor user:', requestor.email);
    }

    // Get or create IT Department
    let itDept = await ServiceDept.findOne({ serviceDeptName: 'IT Department' });
    if (!itDept) {
      const campus = await Campus.findOne();
      const admin = await User.findOne({ role: 'ADMIN' });
      
      itDept = await ServiceDept.create({
        serviceDeptName: 'IT Department',
        campusId: campus?._id,
        createdBy: admin?._id || requestor._id,
        description: 'Information Technology Department'
      });
      console.log('✓ Created IT Department');
    } else {
      console.log('✓ Found IT Department');
    }

    // Get or create status
    let statusOpen = await ServiceRequestStatus.findOne({ systemName: 'open' });
    if (!statusOpen) {
      statusOpen = await ServiceRequestStatus.create({
        name: 'Open',
        systemName: 'open',
        description: 'Request is open and waiting for assignment',
        userId: requestor._id,
        sequence: 1,
        isOpen: true
      });
      console.log('✓ Created Open status');
    } else {
      console.log('✓ Found Open status');
    }

    // Create user service requests (not assigned to anyone yet)
    const userRequests = [
      {
        serviceRequestNo: `SR-USER-${Date.now()}-1`,
        title: 'Password Reset Required',
        description: 'I need to reset my Windows password. The current one has expired.',
        priorityLevel: 'Medium',
        priority: 'Medium',
        statusId: statusOpen._id,
        userId: requestor._id,
        requestorId: requestor._id,
        serviceDeptId: itDept._id,
        approvalStatus: 'Pending',
        createdAt: new Date()
      },
      {
        serviceRequestNo: `SR-USER-${Date.now()}-2`,
        title: 'Monitor Issue - No Display',
        description: 'My external monitor is not showing any display. Please check the connection.',
        priorityLevel: 'High',
        priority: 'High',
        statusId: statusOpen._id,
        userId: requestor._id,
        requestorId: requestor._id,
        serviceDeptId: itDept._id,
        approvalStatus: 'Pending',
        createdAt: new Date()
      },
      {
        serviceRequestNo: `SR-USER-${Date.now()}-3`,
        title: 'VPN Access Request',
        description: 'Need VPN access for working from home. Please provide credentials.',
        priorityLevel: 'High',
        priority: 'High',
        statusId: statusOpen._id,
        userId: requestor._id,
        requestorId: requestor._id,
        serviceDeptId: itDept._id,
        approvalStatus: 'Pending',
        createdAt: new Date()
      },
      {
        serviceRequestNo: `SR-USER-${Date.now()}-4`,
        title: 'Antivirus Software Installation',
        description: 'Need to install updated antivirus software on my workstation.',
        priorityLevel: 'Medium',
        priority: 'Medium',
        statusId: statusOpen._id,
        userId: requestor._id,
        requestorId: requestor._id,
        serviceDeptId: itDept._id,
        approvalStatus: 'Pending',
        createdAt: new Date()
      },
      {
        serviceRequestNo: `SR-USER-${Date.now()}-5`,
        title: 'Keyboard and Mouse Not Working',
        description: 'Both keyboard and mouse stopped working suddenly. Need replacement.',
        priorityLevel: 'High',
        priority: 'High',
        statusId: statusOpen._id,
        userId: requestor._id,
        requestorId: requestor._id,
        serviceDeptId: itDept._id,
        approvalStatus: 'Pending',
        createdAt: new Date()
      }
    ];

    // Insert requests
    const createdRequests = await ServiceRequest.insertMany(userRequests);
    console.log(`\n✓ Created ${createdRequests.length} user service requests\n`);

    console.log('========== USER SERVICE REQUESTS ==========');
    createdRequests.forEach((req, idx) => {
      console.log(`${idx + 1}. ${req.title}`);
      console.log(`   Request No: ${req.serviceRequestNo}`);
      console.log(`   Priority: ${req.priority}`);
      console.log(`   Status: ${req.approvalStatus}\n`);
    });

    console.log('✓ All user requests created successfully!');
    console.log('\nNow technicians can see these requests in "User Requests" tab');

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error('✗ Error:', error.message);
    process.exit(1);
  }
}

createUserServiceRequests();
