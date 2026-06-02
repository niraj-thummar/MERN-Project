require('dotenv').config();
const mongoose = require('mongoose');
const ServiceRequestStatus = require('./src/models/ServiceRequestStatus');
const User = require('./src/models/User');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/service-request-db';

async function setupStatuses() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('✓ Connected to MongoDB\n');

    // Get a technician user
    const technician = await User.findOne({ role: 'TECHNICIAN' });
    if (!technician) {
      console.log('✗ No technician found');
      process.exit(1);
    }

    // Delete existing duplicates if any
    await ServiceRequestStatus.deleteMany({
      systemName: { $in: ['in-progress', 'completed', 'closed', 'on-hold'] }
    });

    // Create statuses
    const statuses = [
      {
        name: 'In Progress',
        systemName: 'in-progress',
        description: 'Request is being worked on',
        userId: technician._id,
        sequence: 2,
        isOpen: true,
        isAllowedForTechnician: true
      },
      {
        name: 'Completed',
        systemName: 'completed',
        description: 'Request has been completed',
        userId: technician._id,
        sequence: 3,
        isOpen: false,
        isNoFurtherActionRequired: true,
        isAllowedForTechnician: true
      },
      {
        name: 'Closed',
        systemName: 'closed',
        description: 'Request is closed',
        userId: technician._id,
        sequence: 4,
        isOpen: false,
        isNoFurtherActionRequired: true,
        isAllowedForTechnician: true
      },
      {
        name: 'On Hold',
        systemName: 'on-hold',
        description: 'Request is on hold',
        userId: technician._id,
        sequence: 5,
        isOpen: true,
        isAllowedForTechnician: true
      }
    ];

    const createdStatuses = await ServiceRequestStatus.insertMany(statuses);
    console.log(`✓ Created ${createdStatuses.length} technician statuses\n`);

    console.log('Use these IDs in your code:\n');
    createdStatuses.forEach((status) => {
      console.log(`${status.name}: ${status._id}`);
    });

    // Output as config
    console.log('\n\n// Add this to TechnicianDashboard.jsx:');
    console.log('const statusOptions = [');
    createdStatuses.forEach((status) => {
      console.log(`  { id: '${status._id}', name: '${status.name}' },`);
    });
    console.log('];');

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error('✗ Error:', error.message);
    process.exit(1);
  }
}

setupStatuses();
