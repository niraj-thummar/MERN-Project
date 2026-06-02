require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./src/models/User');
const ServiceRequest = require('./src/models/ServiceRequest');
const ServiceRequestStatus = require('./src/models/ServiceRequestStatus');
const ServiceDept = require('./src/models/ServiceDept');
const Staff = require('./src/models/Staff');
const Campus = require('./src/models/Campus');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/service-request-db';

async function createTechnicianTestData() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('✓ Connected to MongoDB');

    // Get or create technician
    const technician = await User.findOne({ email: 'tech@example.com' });
    if (!technician) {
      console.log('✗ Technician user not found');
      process.exit(1);
    }
    console.log('✓ Found technician:', technician.email);

    // Get or create requestor
    let requestor = await User.findOne({ email: 'user@example.com' });
    if (!requestor) {
      requestor = await User.create({
        name: 'Test User',
        email: 'user@example.com',
        password: 'user123',
        role: 'REQUESTOR'
      });
      console.log('✓ Created requestor:', requestor.email);
    } else {
      console.log('✓ Found requestor:', requestor.email);
    }

    // Get or create campus
    let campus = await Campus.findOne();
    if (!campus) {
      campus = await Campus.create({
        campusName: 'Main Campus',
        location: 'Central Location'
      });
      console.log('✓ Created Main Campus');
    } else {
      console.log('✓ Found existing campus');
    }

    // Get or create IT Department
    let admin = await User.findOne({ role: 'ADMIN' });
    let itDept = await ServiceDept.findOne({ serviceDeptName: 'IT Department' });
    if (!itDept) {
      itDept = await ServiceDept.create({
        serviceDeptName: 'IT Department',
        campusId: campus._id,
        createdBy: admin?._id || technician._id,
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
        userId: technician._id,
        sequence: 1,
        isOpen: true
      });
      console.log('✓ Created Open status');
    } else {
      console.log('✓ Found Open status');
    }

    // Create test service requests
    const testRequests = [
      {
        serviceRequestNo: `SR-TEST-${Date.now()}-1`,
        title: 'Laptop Issue - Screen Not Working',
        description: 'My laptop screen stopped working after update',
        priorityLevel: 'High',
        priority: 'High',
        statusId: statusOpen._id,
        userId: requestor._id,
        requestorId: requestor._id,
        serviceDeptId: itDept._id,
        assignedToUserId: technician._id,
        assignedDateTime: new Date(),
        approvalStatus: 'Pending'
      },
      {
        serviceRequestNo: `SR-TEST-${Date.now()}-2`,
        title: 'Email Configuration Required',
        description: 'Need to configure email on new desktop machine',
        priorityLevel: 'Medium',
        priority: 'Medium',
        statusId: statusOpen._id,
        userId: requestor._id,
        requestorId: requestor._id,
        serviceDeptId: itDept._id,
        assignedToUserId: technician._id,
        assignedDateTime: new Date(),
        approvalStatus: 'Approved'
      },
      {
        serviceRequestNo: `SR-TEST-${Date.now()}-3`,
        title: 'Network Access Issue',
        description: 'Cannot access shared network drive since this morning',
        priorityLevel: 'High',
        priority: 'High',
        statusId: statusOpen._id,
        userId: requestor._id,
        requestorId: requestor._id,
        serviceDeptId: itDept._id,
        assignedToUserId: technician._id,
        assignedDateTime: new Date(),
        approvalStatus: 'Pending'
      },
      {
        serviceRequestNo: `SR-TEST-${Date.now()}-4`,
        title: 'Printer Installation',
        description: 'Need to install and configure new printer in office',
        priorityLevel: 'Low',
        priority: 'Low',
        statusId: statusOpen._id,
        userId: requestor._id,
        requestorId: requestor._id,
        serviceDeptId: itDept._id,
        assignedToUserId: technician._id,
        assignedDateTime: new Date(),
        approvalStatus: 'Rejected'
      },
      {
        serviceRequestNo: `SR-TEST-${Date.now()}-5`,
        title: 'Software License Update',
        description: 'Need to update Microsoft Office license on workstation',
        priorityLevel: 'Medium',
        priority: 'Medium',
        statusId: statusOpen._id,
        userId: requestor._id,
        requestorId: requestor._id,
        serviceDeptId: itDept._id,
        assignedToUserId: technician._id,
        assignedDateTime: new Date(),
        approvalStatus: 'Approved'
      }
    ];

    // Insert test requests
    const createdRequests = await ServiceRequest.insertMany(testRequests);
    console.log(`✓ Created ${createdRequests.length} test service requests`);

    // Display summary
    console.log('\n========== TEST DATA SUMMARY ==========');
    console.log(`Technician: ${technician.name} (${technician.email})`);
    console.log(`Password: tech123`);
    console.log(`\nCreated Service Requests:`);
    createdRequests.forEach((req, idx) => {
      console.log(`${idx + 1}. ${req.title} (${req.approvalStatus})`);
    });
    console.log('\n✓ Test data created successfully!');
    console.log('You can now login with:');
    console.log('Email: tech@example.com');
    console.log('Password: tech123');

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error('✗ Error:', error.message);
    process.exit(1);
  }
}

createTechnicianTestData();
