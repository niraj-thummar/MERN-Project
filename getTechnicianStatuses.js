require('dotenv').config();
const mongoose = require('mongoose');
const ServiceRequestStatus = require('./src/models/ServiceRequestStatus');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/service-request-db';

async function getTechnicianStatuses() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('✓ Connected to MongoDB\n');

    const statuses = await ServiceRequestStatus.find({
      $or: [
        { systemName: { $in: ['in-progress', 'completed', 'closed', 'on-hold'] } }
      ]
    }).sort({ sequence: 1 });

    console.log('Available Technician Statuses:\n');
    statuses.forEach((status) => {
      console.log(`Name: ${status.name}`);
      console.log(`ID: ${status._id}`);
      console.log(`System Name: ${status.systemName}`);
      console.log('---');
    });

    // Create config file for frontend
    const statusConfig = statuses.map(s => ({
      id: s._id.toString(),
      name: s.name,
      systemName: s.systemName
    }));

    console.log('\n✓ Use these IDs in the update modal:\n');
    console.log('const statusOptions = ' + JSON.stringify(statusConfig, null, 2));

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error('✗ Error:', error.message);
    process.exit(1);
  }
}

getTechnicianStatuses();
