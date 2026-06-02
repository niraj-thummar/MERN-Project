const http = require('http');
const mongoose = require('mongoose');
require('dotenv').config();
const jwt = require('jsonwebtoken');
const User = require('./models/User');

async function getApiData() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    
    // Get any user to create a token
    const user = await User.findOne();
    if (!user) {
      console.log('No user found in database');
      process.exit(1);
    }
    
    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET || 'secret_key',
      { expiresIn: '1h' }
    );
    
    console.log('Using user:', user.name, '(', user.role, ')');
    console.log('Token created:', token.substring(0, 20) + '...\n');
    
    const options = {
      hostname: 'localhost',
      port: 5000,
      path: '/api/department-person',
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    };
    
    const req = http.request(options, (res) => {
      let data = '';
      
      res.on('data', (chunk) => {
        data += chunk;
      });
      
      res.on('end', () => {
        try {
          const jsonData = JSON.parse(data);
          console.log('API Response Status:', res.statusCode);
          console.log('\nTotal Records:', jsonData.data?.length || 0);
          console.log('\n=== FIRST RECORD ===');
          if (jsonData.data && jsonData.data[0]) {
            const first = jsonData.data[0];
            console.log('_id:', first._id);
            console.log('staffName:', first.staffName);
            console.log('serviceDeptId:', first.serviceDeptId);
            console.log('fromDate:', first.fromDate);
            console.log('\nFull First Record:');
            console.log(JSON.stringify(first, null, 2));
          }
          
          mongoose.disconnect();
          process.exit(0);
        } catch (error) {
          console.error('Error parsing response:', error.message);
          mongoose.disconnect();
          process.exit(1);
        }
      });
    });
    
    req.on('error', (error) => {
      console.error('Request error:', error.message);
      mongoose.disconnect();
      process.exit(1);
    });
    
    req.end();
  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
}

getApiData();
