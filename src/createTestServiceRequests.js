const mongoose = require('mongoose')
const ServiceRequest = require('./models/ServiceRequest')
const User = require('./models/User')
const ServiceDept = require('./models/ServiceDept')
const ServiceRequestStatus = require('./models/ServiceRequestStatus')
const ServiceRequestType = require('./models/ServiceRequestType')
const dotenv = require('dotenv')

dotenv.config()

const createTestServiceRequests = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI)
    console.log('Connected to MongoDB')

    // Get or create required data
    const users = await User.find().limit(5)
    const departments = await ServiceDept.find().limit(1)
    const statuses = await ServiceRequestStatus.find()
    const types = await ServiceRequestType.find().limit(1)

    if (!users.length) {
      console.log('No users found. Please create users first.')
      process.exit(1)
    }

    if (!departments.length) {
      console.log('No departments found. Please create departments first.')
      process.exit(1)
    }

    if (!statuses.length) {
      console.log('No statuses found. Please seed statuses first.')
      process.exit(1)
    }

    if (!types.length) {
      console.log('No request types found. Please create request types first.')
      process.exit(1)
    }

    const requestor = users[0]
    const assignedUser = users[1] || users[0]
    const department = departments[0]
    const status = statuses[0]
    const type = types[0]

    console.log('Creating test service requests...')

    // Delete existing test requests
    await ServiceRequest.deleteMany({ title: { $regex: 'Test Service Request' } })

    // Create 15 test requests with different approval statuses and priorities
    const testRequests = []
    
    // 5 Approved requests
    for (let i = 1; i <= 5; i++) {
      testRequests.push({
        serviceRequestNo: `TSR-APP-${Date.now()}-${i}`,
        title: `Test Service Request - Approved ${i}`,
        description: `This is a test service request that has been approved. Request #${i}`,
        priorityLevel: ['High', 'Medium', 'Low'][i % 3],
        priority: ['High', 'Medium', 'Low'][i % 3],
        statusId: status._id,
        approvalStatus: 'Approved',
        approvedByUserId: assignedUser._id,
        approvalDateTime: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000),
        userId: requestor._id,
        requestorId: requestor._id,
        serviceDeptId: department._id,
        serviceRequestTypeId: type._id,
        assignedToUserId: assignedUser._id,
        assignedDateTime: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000)
      })
    }

    // 5 Pending requests
    for (let i = 1; i <= 5; i++) {
      testRequests.push({
        serviceRequestNo: `TSR-PND-${Date.now()}-${i}`,
        title: `Test Service Request - Pending ${i}`,
        description: `This is a test service request that is still pending approval. Request #${i}`,
        priorityLevel: ['High', 'Medium', 'Low'][(i + 1) % 3],
        priority: ['High', 'Medium', 'Low'][(i + 1) % 3],
        statusId: status._id,
        approvalStatus: 'Pending',
        userId: requestor._id,
        requestorId: requestor._id,
        serviceDeptId: department._id,
        serviceRequestTypeId: type._id
      })
    }

    // 5 Rejected requests
    for (let i = 1; i <= 5; i++) {
      testRequests.push({
        serviceRequestNo: `TSR-REJ-${Date.now()}-${i}`,
        title: `Test Service Request - Rejected ${i}`,
        description: `This is a test service request that has been rejected. Request #${i}`,
        priorityLevel: ['High', 'Medium', 'Low'][(i + 2) % 3],
        priority: ['High', 'Medium', 'Low'][(i + 2) % 3],
        statusId: status._id,
        approvalStatus: 'Rejected',
        approvalRemark: `Rejected because of insufficient information or other reasons.`,
        approvedByUserId: assignedUser._id,
        approvalDateTime: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000),
        userId: requestor._id,
        requestorId: requestor._id,
        serviceDeptId: department._id,
        serviceRequestTypeId: type._id
      })
    }

    const createdRequests = await ServiceRequest.insertMany(testRequests)
    console.log(`✓ Created ${createdRequests.length} test service requests`)

    console.log('\nTest Data Summary:')
    console.log(`- Approved: 5`)
    console.log(`- Pending: 5`)
    console.log(`- Rejected: 5`)
    console.log(`- Department: ${department.name}`)
    console.log(`- Requestor: ${requestor.name}`)

    setTimeout(() => {
      process.exit(0)
    }, 1000)
  } catch (error) {
    console.error('Error creating test service requests:', error)
    process.exit(1)
  }
}

createTestServiceRequests()
