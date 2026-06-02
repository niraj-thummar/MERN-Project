const mongoose = require('mongoose');
require('dotenv').config();
const ServiceDeptPerson = require('./models/ServiceDeptPerson');
const ServiceDept = require('./models/ServiceDept');
const Staff = require('./models/Staff');
const User = require('./models/User');

async function fetchData() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    
    const records = await ServiceDeptPerson.find()
      .populate('serviceDeptId', 'serviceDeptName')
      .populate({
        path: 'staffId',
        select: 'designation mobile name isActive',
        populate: { 
          path: 'userId', 
          select: 'name email role'
        }
      })
      .sort({ createdAt: -1 });
    
    console.log('\n=== ALL DEPARTMENT PERSONS IN DATABASE ===\n');
    records.forEach((dp, idx) => {
      console.log(`[${idx + 1}] Department Person Record:`);
      console.log(`    ID: ${dp._id}`);
      console.log(`    Department: ${dp.serviceDeptId?.serviceDeptName || 'N/A'}`);
      console.log(`    Staff Name (from staffName field): ${dp.staffName || 'N/A'}`);
      console.log(`    Designation: ${dp.staffId?.designation || 'N/A'}`);
      console.log(`    From Date: ${new Date(dp.fromDate).toLocaleDateString()}`);
      console.log(`    To Date: ${dp.toDate ? new Date(dp.toDate).toLocaleDateString() : 'Active'}`);
      console.log(`    Is HOD Staff: ${dp.isHODStaff ? 'Yes' : 'No'}`);
      console.log();
    });
    
    console.log(`Total Records: ${records.length}\n`);
    
    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
}

fetchData();
