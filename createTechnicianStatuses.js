require('dotenv').config();
const mongoose = require('mongoose');
const ServiceRequestStatus = require('./src/models/ServiceRequestStatus');
const User = require('./src/models/User');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/service-request-db';

async function createTechnicianStatuses() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('✓ Connected to MongoDB\n');

    // Get a technician user
    const technician = await User.findOne({ role: 'TECHNICIAN' });
    if (!technician) {
      console.log('✗ No technician found');
      process.exit(1);
    }

    // Check if statuses exist
    const existingStatuses = await ServiceRequestStatus.find({
      $or: [
        { systemName: 'in-progress' },
        { systemName: 'completed' },
        { systemName: 'closed' },
        { systemName: 'on-hold' }
      ]
    });

    if (existingStatuses.length === 4) {
      console.log('✓ All technician statuses already exist\n');
      console.log('Available Statuses:');
      existingStatuses.forEach((status, idx) => {
        console.log(`${idx + 1}. ${status.name} (ID: ${status._id})`);
      });
    } else {
      // Create statuses if they don't exist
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

      console.log('Available Statuses for Update:');
      createdStatuses.forEach((status, idx) => {
        console.log(`${idx + 1}. ${status.name} (ID: ${status._id})`);
      });
    }

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error('✗ Error:', error.message);
    process.exit(1);
  }
}

createTechnicianStatuses();
