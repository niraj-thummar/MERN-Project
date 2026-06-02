const http = require('http');

const options = {
  hostname: 'localhost',
  port: 5000,
  path: '/api/department-person',
  method: 'GET'
};

const req = http.request(options, (res) => {
  let data = '';

  res.on('data', (chunk) => {
    data += chunk;
  });

  res.on('end', () => {
    try {
      const jsonData = JSON.parse(data);
      console.log('API Response:');
      console.log('\nFirst Record:');
      if (jsonData.data && jsonData.data[0]) {
        console.log(JSON.stringify(jsonData.data[0], null, 2));
      } else {
        console.log('No data found');
      }
      
      console.log('\n\nAll Records Summary:');
      if (jsonData.data) {
        jsonData.data.forEach((record, idx) => {
          console.log(`\nRecord ${idx + 1}:`);
          console.log(`  _id: ${record._id}`);
          console.log(`  staffName: ${record.staffName}`);
          console.log(`  serviceDeptId: ${JSON.stringify(record.serviceDeptId)}`);
        });
      }
    } catch (error) {
      console.error('Error parsing JSON:', error.message);
      console.log('Raw response:', data);
    }
  });
});

req.on('error', (error) => {
  console.error('Error:', error.message);
});

req.end();
