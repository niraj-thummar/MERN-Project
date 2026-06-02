require('dotenv').config();
const mongoose = require('mongoose');
const ServiceRequestStatus = require('./src/models/ServiceRequestStatus');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/service-request-db';

async function getStatusIds() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('✓ Connected to MongoDB\n');

    const allStatuses = await ServiceRequestStatus.find().sort({ sequence: 1 });

    console.log('All Available Statuses in Database:\n');
    allStatuses.forEach((status) => {
      console.log(`${status.name}`);
      console.log(`  ID: ${status._id}`);
      console.log(`  System Name: ${status.systemName}`);
      console.log('---');
    });

    console.log('\n\nUse these IDs in your update modal:\n');
    const relevantStatuses = allStatuses.filter(s => 
      s.name === 'In Progress' || 
      s.name === 'Completed' || 
      s.name === 'Closed' || 
      s.name === 'On Hold'
    );

    if (relevantStatuses.length > 0) {
      console.log('Replace the status options in TechnicianDashboard.jsx:\n');
      relevantStatuses.forEach(s => {
        console.log(`<option value="${s._id}">${s.name}</option>`);
      });
    }

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error('✗ Error:', error.message);
    process.exit(1);
  }
}

getStatusIds();
