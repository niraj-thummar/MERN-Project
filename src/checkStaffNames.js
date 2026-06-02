const mongoose = require('mongoose');
require('dotenv').config();
const ServiceDeptPerson = require('./models/ServiceDeptPerson');
const ServiceDept = require('./models/ServiceDept');
const Staff = require('./models/Staff');
const User = require('./models/User');

mongoose.connect(process.env.MONGO_URI).then(async () => {
  const records = await ServiceDeptPerson.find().sort({createdAt: -1});
  console.log('All ServiceDeptPerson Records:\n');
  records.forEach((r, idx) => {
    console.log(`[${idx+1}] ID: ${r._id}`);
    console.log(`    staffName: '${r.staffName || 'MISSING'}'`);
    console.log(`    staffId: ${r.staffId}`);
    console.log();
  });
  process.exit();
}).catch(e => {
  console.error('Error:', e.message);
  process.exit(1);
});
