const mongoose = require('mongoose')
const dotenv = require('dotenv')
const User = require('./src/models/User')
const Staff = require('./src/models/Staff')
const ServiceRequest = require('./src/models/ServiceRequest')
const ServiceDept = require('./src/models/ServiceDept')

dotenv.config()

async function checkHODData() {
  try {
    await mongoose.connect(process.env.MONGO_URI)
    
    const hodUser = await User.findOne({ email: 'hod@example.com' })
    const hodStaff = await Staff.findOne({ userId: hodUser._id }).populate('serviceDeptId')
    
    console.log('HOD User:', hodUser.name)
    console.log('Department:', hodStaff.serviceDeptId.serviceDeptName)
    
    const requests = await ServiceRequest.find({ serviceDeptId: hodStaff.serviceDeptId._id })
    console.log('Total Service Requests:', requests.length)
    
    const stats = {
      approved: requests.filter(r => r.approvalStatus === 'Approved').length,
      pending: requests.filter(r => r.approvalStatus === 'Pending').length,
      rejected: requests.filter(r => r.approvalStatus === 'Rejected').length
    }
    
    console.log('Approved:', stats.approved)
    console.log('Pending:', stats.pending)
    console.log('Rejected:', stats.rejected)
    
    process.exit(0)
  } catch (error) {
    console.error('Error:', error.message)
    process.exit(1)
  }
}

checkHODData()
