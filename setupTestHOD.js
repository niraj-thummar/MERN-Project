const mongoose = require('mongoose')
const dotenv = require('dotenv')
const User = require('./src/models/User')
const Staff = require('./src/models/Staff')
const Campus = require('./src/models/Campus')
const ServiceDept = require('./src/models/ServiceDept')

dotenv.config()

async function setupTestHOD() {
  try {
    await mongoose.connect(process.env.MONGO_URI)
    console.log('Connected to MongoDB')

    // Get or create campus and department
    let campus = await Campus.findOne({ campusName: 'Main Campus' })
    if (!campus) {
      campus = await Campus.create({ campusName: 'Main Campus', location: 'Main Building' })
    }

    let dept = await ServiceDept.findOne({ serviceDeptName: 'IT Department' })
    if (!dept) {
      const admin = await User.findOne({ role: 'ADMIN' })
      dept = await ServiceDept.create({
        serviceDeptName: 'IT Department',
        campusId: campus._id,
        description: 'IT Department',
        createdBy: admin._id
      })
    }

    console.log('Department ID:', dept._id)

    // Update or create HOD user with email hod@example.com
    let hodUser = await User.findOne({ email: 'hod@example.com' })
    
    if (!hodUser) {
      hodUser = await User.create({
        name: 'HOD User',
        email: 'hod@example.com',
        password: 'hod123456',  // Plain password before hashing
        role: 'HOD'
      })
      console.log('Created new HOD user')
    } else {
      console.log('HOD user already exists')
    }

    console.log('HOD User ID:', hodUser._id)

    // Create or update HOD staff record
    let hodStaff = await Staff.findOne({ userId: hodUser._id })
    if (!hodStaff) {
      hodStaff = await Staff.create({
        userId: hodUser._id,
        campusId: campus._id,
        serviceDeptId: dept._id,
        designation: 'IT Head',
        mobile: '9876543210',
        isActive: true
      })
      console.log('Created HOD staff record')
    } else {
      console.log('HOD staff record already exists')
    }

    console.log('\n✓ Test HOD Setup Complete!')
    console.log('Email:', 'hod@example.com')
    console.log('Password:', 'hod123456')
    console.log('HOD ID:', hodUser._id)
    console.log('Department:', dept.serviceDeptName)
    console.log('Department ID:', dept._id)

    mongoose.connection.close()
  } catch (error) {
    console.error('Error:', error.message)
    mongoose.connection.close()
  }
}

setupTestHOD()
