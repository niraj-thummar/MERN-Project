const mongoose = require('mongoose')
const ServiceRequest = require('./models/ServiceRequest')
const Staff = require('./models/Staff')
const User = require('./models/User')
const dotenv = require('dotenv')

dotenv.config()

const checkData = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI)
    console.log('Connected to MongoDB\n')

    // Get HOD user
    const hods = await User.find({ role: 'HOD' }).limit(1)
    if (hods.length === 0) {
      console.log('No HOD users found')
      process.exit(1)
    }

    const hodUser = hods[0]
    console.log('HOD User:', hodUser.name, '(ID:', hodUser._id, ')')

    // Get HOD's staff record
    const hodStaff = await Staff.findOne({ userId: hodUser._id }).populate('serviceDeptId')
    if (!hodStaff) {
      console.log('No staff record found for HOD')
      process.exit(1)
    }

    console.log('HOD Department:', hodStaff.serviceDeptId?.name, '(ID:', hodStaff.serviceDeptId?._id, ')\n')

    // Count requests in that department
    const deptId = hodStaff.serviceDeptId?._id
    const totalRequests = await ServiceRequest.countDocuments({ serviceDeptId: deptId })
    const approvedRequests = await ServiceRequest.countDocuments({ 
      serviceDeptId: deptId, 
      approvalStatus: 'Approved' 
    })
    const pendingRequests = await ServiceRequest.countDocuments({ 
      serviceDeptId: deptId, 
      approvalStatus: 'Pending' 
    })
    const rejectedRequests = await ServiceRequest.countDocuments({ 
      serviceDeptId: deptId, 
      approvalStatus: 'Rejected' 
    })

    console.log('Service Requests in HOD department:')
    console.log(`- Total: ${totalRequests}`)
    console.log(`- Approved: ${approvedRequests}`)
    console.log(`- Pending: ${pendingRequests}`)
    console.log(`- Rejected: ${rejectedRequests}`)

    // Show sample request
    const sampleRequest = await ServiceRequest.findOne({ serviceDeptId: deptId })
    if (sampleRequest) {
      console.log('\nSample Request:')
      console.log('- Title:', sampleRequest.title)
      console.log('- Approval Status:', sampleRequest.approvalStatus)
      console.log('- Priority:', sampleRequest.priority)
    }

    process.exit(0)
  } catch (error) {
    console.error('Error:', error)
    process.exit(1)
  }
}

checkData()
