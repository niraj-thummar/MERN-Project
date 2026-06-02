const mongoose = require('mongoose');
require('dotenv').config();

const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/serviceRequestDB';

mongoose.connect(mongoURI).then(async () => {
  console.log('MongoDB connected\n');
  
  const ServiceRequest = require('./models/ServiceRequest');
  
  try {
    const count = await ServiceRequest.countDocuments();
    console.log('Total requests in DB:', count);
    
    if (count > 0) {
      const requests = await ServiceRequest.find().limit(3);
      console.log('\nFirst 3 requests:');
      requests.forEach((req, i) => {
        console.log(`\n${i + 1}. ${req.serviceRequestNo}`);
        console.log('   Title:', req.title);
        console.log('   UserId:', req.userId);
        console.log('   ServiceDeptId:', req.serviceDeptId);
      });
    }
    
    process.exit(0);
  } catch (err) {
    console.error('Error:', err.message);
    process.exit(1);
  }
}).catch(err => {
  console.error('Connection error:', err.message);
  process.exit(1);
});
