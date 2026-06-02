const mongoose = require('mongoose')
const dotenv = require('dotenv')
const User = require('./src/models/User')
const Staff = require('./src/models/Staff')
const Campus = require('./src/models/Campus')
const ServiceDept = require('./src/models/ServiceDept')

dotenv.config()

async function createHODUser() {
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

    // Delete existing test HOD
    await User.deleteOne({ email: 'hod@example.com' })
    console.log('Deleted existing HOD user')

    // Create new HOD user with fresh password
    const hodUser = new User({
      name: 'HOD User',
      email: 'hod@example.com',
      password: 'hod123456',
      role: 'HOD'
    })
    
    await hodUser.save() // This triggers the pre-save hash hook
    console.log('✓ HOD user created with fresh password hash')

    // Create HOD staff record
    let hodStaff = await Staff.findOne({ userId: hodUser._id })
    if (hodStaff) {
      await Staff.deleteOne({ userId: hodUser._id })
    }

    hodStaff = await Staff.create({
      userId: hodUser._id,
      campusId: campus._id,
      serviceDeptId: dept._id,
      name: 'HOD User',
      designation: 'IT Head',
      mobile: '9876543210',
      isActive: true
    })
    console.log('✓ HOD staff record created')

    console.log('\n✓ HOD Setup Complete!')
    console.log('Email: hod@example.com')
    console.log('Password: hod123456')
    console.log('Role: HOD')

    mongoose.connection.close()
  } catch (error) {
    console.error('Error:', error.message)
    mongoose.connection.close()
  }
}

createHODUser()
