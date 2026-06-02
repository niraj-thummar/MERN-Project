const mongoose = require('mongoose');
require('dotenv').config();
const ServiceDeptPerson = require('./models/ServiceDeptPerson');
const ServiceDept = require('./models/ServiceDept');
const Staff = require('./models/Staff');
const User = require('./models/User');

mongoose.connect(process.env.MONGO_URI).then(async () => {
  const total = await ServiceDeptPerson.countDocuments();
  console.log('Total ServiceDeptPerson records:', total);

  const withoutStaffName = await ServiceDeptPerson.countDocuments({ staffName: { $exists: false } });
  console.log('Records WITHOUT staffName:', withoutStaffName);

  const withStaffName = await ServiceDeptPerson.countDocuments({ staffName: { $exists: true } });
  console.log('Records WITH staffName:', withStaffName);

  if (withoutStaffName > 0) {
    console.log('\nRecords missing staffName:');
    const missing = await ServiceDeptPerson.find({ staffName: { $exists: false } });
    missing.forEach(r => {
      console.log('  _id:', r._id, '- staffId:', r.staffId);
    });
  }

  process.exit();
}).catch(e => {
  console.error('Error:', e.message);
  process.exit(1);
});
