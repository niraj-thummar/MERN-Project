const mongoose = require('mongoose')
const jwt = require('jsonwebtoken')
const dotenv = require('dotenv')

dotenv.config()

// Test token creation and verification
const User = require('./src/models/User')
const Staff = require('./src/models/Staff')
const ServiceDept = require('./src/models/ServiceDept')
const ServiceRequest = require('./src/models/ServiceRequest')
const ServiceRequestStatus = require('./src/models/ServiceRequestStatus')

async function testAuth() {
  try {
    await mongoose.connect(process.env.MONGO_URI)
    console.log('Connected to MongoDB')

    // Get HOD user
    const hodUser = await User.findOne({ role: 'HOD' })
    console.log('\nHOD User found:', hodUser._id, hodUser.email)

    // Create token
    const token = jwt.sign(
      { id: hodUser._id.toString(), role: hodUser.role },
      process.env.JWT_SECRET,
      { expiresIn: '1d' }
    )

    console.log('\nGenerated Token:', token)

    // Decode token
    const decoded = jwt.verify(token, process.env.JWT_SECRET)
    console.log('\nDecoded Token:', decoded)

    // Test the report query
    const ServiceRequest = require('./src/models/ServiceRequest')
    
    const hodStaff = await Staff.findOne({ userId: decoded.id }).populate('serviceDeptId')
    console.log('\nHOD Staff:', hodStaff)

    if (hodStaff) {
      const hodDeptId = hodStaff.serviceDeptId._id
      console.log('HOD Department ID:', hodDeptId)

      const requests = await ServiceRequest.find({ serviceDeptId: hodDeptId })
        .populate('statusId', 'name')

      console.log(`\nFound ${requests.length} requests in HOD's department`)
      
      const stats = {
        approved: requests.filter(r => r.approvalStatus === 'Approved').length,
        pending: requests.filter(r => !r.approvalStatus || r.approvalStatus === 'Pending').length,
        rejected: requests.filter(r => r.approvalStatus === 'Rejected').length
      }
      
      console.log('Stats:', stats)
    }

    mongoose.connection.close()
  } catch (error) {
    console.error('Error:', error.message)
    mongoose.connection.close()
  }
}

testAuth()
