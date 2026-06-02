const mongoose = require('mongoose')
const dotenv = require('dotenv')
const User = require('./src/models/User')
const Staff = require('./src/models/Staff')
const ServiceRequest = require('./src/models/ServiceRequest')
const ServiceDept = require('./src/models/ServiceDept')
const ServiceRequestStatus = require('./src/models/ServiceRequestStatus')
const ServiceRequestType = require('./src/models/ServiceRequestType')
const fs = require('fs')

dotenv.config()

async function generateFullReport() {
  try {
    await mongoose.connect(process.env.MONGO_URI)
    console.log('Connected to MongoDB\n')

    const hodUser = await User.findOne({ email: 'hod@example.com' })
    const hodStaff = await Staff.findOne({ userId: hodUser._id }).populate('serviceDeptId')

    console.log('========== HOD REPORT ==========')
    console.log(`HOD Name: ${hodUser.name}`)
    console.log(`Department: ${hodStaff.serviceDeptId.serviceDeptName}`)
    console.log(`Generated: ${new Date().toLocaleString()}\n`)

    const requests = await ServiceRequest.find({ serviceDeptId: hodStaff.serviceDeptId._id })
      .populate('userId', 'name email')
      .populate('requestorId', 'name email')
      .populate('statusId', 'name')
      .populate('serviceRequestTypeId', 'name')
      .sort({ createdAt: -1 })

    // Calculate stats
    const stats = {
      total: requests.length,
      approved: requests.filter(r => r.approvalStatus === 'Approved').length,
      pending: requests.filter(r => !r.approvalStatus || r.approvalStatus === 'Pending').length,
      rejected: requests.filter(r => r.approvalStatus === 'Rejected').length,
      byPriority: {
        High: requests.filter(r => r.priority === 'High').length,
        Medium: requests.filter(r => r.priority === 'Medium').length,
        Low: requests.filter(r => r.priority === 'Low').length
      },
      byStatus: {}
    }

    requests.forEach(req => {
      const statusName = req.statusId?.name || 'Unknown'
      stats.byStatus[statusName] = (stats.byStatus[statusName] || 0) + 1
    })

    console.log('========== STATISTICS ==========')
    console.log(`Total Requests: ${stats.total}`)
    console.log(`✓ Approved: ${stats.approved}`)
    console.log(`⧖ Pending: ${stats.pending}`)
    console.log(`✕ Rejected: ${stats.rejected}`)
    console.log(`\nBy Priority:`)
    console.log(`  High: ${stats.byPriority.High}`)
    console.log(`  Medium: ${stats.byPriority.Medium}`)
    console.log(`  Low: ${stats.byPriority.Low}`)
    console.log(`\nBy Status:`)
    Object.entries(stats.byStatus).forEach(([status, count]) => {
      console.log(`  ${status}: ${count}`)
    })

    console.log('\n========== ALL REQUESTS ==========')
    requests.forEach((req, index) => {
      console.log(`\n${index + 1}. ${req.serviceRequestNo}`)
      console.log(`   Title: ${req.title || 'N/A'}`)
      console.log(`   Requestor: ${req.requestorId?.name || 'Unknown'}`)
      console.log(`   Status: ${req.statusId?.name || 'Unknown'}`)
      console.log(`   Approval: ${req.approvalStatus || 'Pending'}`)
      console.log(`   Priority: ${req.priority || 'Medium'}`)
      console.log(`   Request Type: ${req.serviceRequestTypeId?.name || 'Unknown'}`)
      console.log(`   Created: ${new Date(req.createdAt).toLocaleDateString()}`)
      if (req.description) {
        console.log(`   Description: ${req.description.substring(0, 100)}...`)
      }
    })

    // Generate CSV
    let csv = 'ID,Requestor,Request Number,Status,Approval Status,Priority,Request Type,Date Created\n'
    requests.forEach(req => {
      const requestorName = req.requestorId?.name || 'Unknown'
      const statusName = req.statusId?.name || 'Unknown'
      const typeName = req.serviceRequestTypeId?.name || 'Unknown'
      const createdDate = new Date(req.createdAt).toLocaleDateString()
      csv += `"${req._id}","${requestorName}","${req.serviceRequestNo}","${statusName}","${req.approvalStatus || 'Pending'}","${req.priority || 'Medium'}","${typeName}","${createdDate}"\n`
    })

    // Save CSV to file
    fs.writeFileSync('HOD_Report.csv', csv)
    console.log('\n✓ Report saved to: HOD_Report.csv')

    mongoose.connection.close()
  } catch (error) {
    console.error('Error:', error.message)
    mongoose.connection.close()
  }
}

generateFullReport()
