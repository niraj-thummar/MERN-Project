const mongoose = require('mongoose');
require('dotenv').config();

// Connect to MongoDB
const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/serviceRequestDB';

mongoose.connect(mongoURI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
}).then(() => {
  console.log('MongoDB connected');
  migrate();
}).catch(err => {
  console.error('MongoDB connection error:', err);
  process.exit(1);
});

const ServiceRequest = require('./models/ServiceRequest');
const Staff = require('./models/Staff');

async function migrate() {
  try {
    console.log('Starting ServiceRequest migration...\n');

    // Get all requests that don't have serviceDeptId
    const requestsWithoutDept = await ServiceRequest.find({ 
      serviceDeptId: { $exists: false } 
    }).populate('userId');

    console.log(`Found ${requestsWithoutDept.length} requests without serviceDeptId\n`);

    let updated = 0;
    let skipped = 0;

    for (const req of requestsWithoutDept) {
      if (!req.userId?._id) {
        console.log(`⚠️ Skipping request ${req._id} - no userId`);
        skipped++;
        continue;
      }

      try {
        // Find staff for this user
        const staff = await Staff.findOne({ userId: req.userId._id });

        if (staff && staff.serviceDeptId) {
          // Update the request
          await ServiceRequest.findByIdAndUpdate(
            req._id,
            { serviceDeptId: staff.serviceDeptId },
            { new: true }
          );
          console.log(`✅ Updated ${req.serviceRequestNo} - Department: ${staff.serviceDeptId}`);
          updated++;
        } else {
          console.log(`⚠️ Skipping ${req.serviceRequestNo} - No staff or serviceDeptId found`);
          skipped++;
        }
      } catch (err) {
        console.error(`❌ Error updating ${req._id}:`, err.message);
      }
    }

    console.log(`\n✅ Migration complete!`);
    console.log(`Updated: ${updated}`);
    console.log(`Skipped: ${skipped}`);
    
    process.exit(0);
  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
}
