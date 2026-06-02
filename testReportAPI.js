const mongoose = require('mongoose')
const dotenv = require('dotenv')

dotenv.config()

const ServiceRequest = require('./src/models/ServiceRequest')
const Staff = require('./src/models/Staff')
const User = require('./src/models/User')
const ServiceDept = require('./src/models/ServiceDept')
const ServiceRequestStatus = require('./src/models/ServiceRequestStatus')
const ServiceRequestType = require('./src/models/ServiceRequestType')

async function testReportAPI() {
  try {
    await mongoose.connect(process.env.MONGO_URI)
    console.log('Connected to MongoDB')

    // Get all HOD users
    const hodUsers = await User.find({ role: 'HOD' }).limit(1)
    console.log('\nHOD Users:', hodUsers)

    if (hodUsers.length === 0) {
      console.log('No HOD users found')
      return
    }

    const hodUserId = hodUsers[0]._id
    console.log('\nTesting with HOD ID:', hodUserId)

    // Find HOD's staff record
    const hodStaff = await Staff.findOne({ userId: hodUserId }).populate('serviceDeptId')
    console.log('\nHOD Staff:', hodStaff)

    if (!hodStaff) {
      console.log('No staff record found for this HOD')
      return
    }

    const hodDeptId = hodStaff.serviceDeptId?._id
    console.log('\nHOD Department ID:', hodDeptId)

    // Get all service requests for this department
    const allRequests = await ServiceRequest.find({ serviceDeptId: hodDeptId })
      .populate('userId', 'name email')
      .populate('requestorId', 'name email')
      .populate('serviceDeptId', 'name')
      .populate('statusId', 'name')
      .populate('serviceRequestTypeId', 'name')

    console.log('\nTotal Service Requests for HOD department:', allRequests.length)
    
    // Show breakdown
    const approved = allRequests.filter(r => r.approvalStatus === 'Approved').length
    const pending = allRequests.filter(r => !r.approvalStatus || r.approvalStatus === 'Pending').length
    const rejected = allRequests.filter(r => r.approvalStatus === 'Rejected').length

    console.log('\nApproved:', approved)
    console.log('Pending:', pending)
    console.log('Rejected:', rejected)

    // Show first few requests
    console.log('\n--- Sample Requests ---')
    allRequests.slice(0, 3).forEach(req => {
      console.log({
        id: req._id,
        requestor: req.requestorId?.name,
        status: req.statusId?.name,
        approvalStatus: req.approvalStatus,
        priority: req.priority
      })
    })

    mongoose.connection.close()
  } catch (error) {
    console.error('Test failed:', error.message)
    mongoose.connection.close()
  }
}

testReportAPI()
