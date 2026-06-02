const ServiceRequest = require('../models/ServiceRequest')
const Staff = require('../models/Staff')
const User = require('../models/User')

// Get HOD report data with filters
const getHodReport = async (req, res) => {
  try {
    const { startDate, endDate, status, approvalStatus, department } = req.query
    const hodUserId = req.user.id

    console.log('Getting report for HOD:', hodUserId)

    // Find HOD's staff record to get department
    const hodStaff = await Staff.findOne({ userId: hodUserId }).populate('serviceDeptId')
    console.log('HOD Staff:', hodStaff)

    if (!hodStaff) {
      return res.status(404).json({ success: false, message: 'HOD staff record not found' })
    }

    const hodDeptId = hodStaff.serviceDeptId?._id

    // Build query - get all requests from the HOD's department
    let query = { serviceDeptId: hodDeptId }

    // Date filters
    if (startDate || endDate) {
      query.createdAt = {}
      if (startDate) query.createdAt.$gte = new Date(startDate)
      if (endDate) {
        const endDateObj = new Date(endDate)
        endDateObj.setHours(23, 59, 59, 999)
        query.createdAt.$lte = endDateObj
      }
    }

    // Status filter
    if (status && status !== 'all') {
      query['statusId.name'] = { $regex: status, $options: 'i' }
    }

    // Approval status filter
    if (approvalStatus && approvalStatus !== 'all') {
      query.approvalStatus = approvalStatus
    }

    // Department filter (if HOD wants to filter further, but usually it's their own)
    if (department && department !== 'all') {
      query['serviceDeptId.name'] = { $regex: department, $options: 'i' }
    }

    const requests = await ServiceRequest.find(query)
      .populate('userId', 'name email')
      .populate('requestorId', 'name email')
      .populate('serviceDeptId', 'name')
      .populate('statusId', 'name')
      .populate('serviceRequestTypeId', 'name')
      .sort({ createdAt: -1 })

    console.log(`Found ${requests.length} requests for HOD`)

    // Calculate stats from the fetched requests
    const stats = {
      totalRequests: requests.length,
      pendingApproval: requests.filter(r => !r.approvalStatus || r.approvalStatus === 'Pending').length,
      approved: requests.filter(r => r.approvalStatus === 'Approved').length,
      rejected: requests.filter(r => r.approvalStatus === 'Rejected').length,
      byPriority: {
        High: requests.filter(r => r.priority === 'High').length,
        Medium: requests.filter(r => r.priority === 'Medium').length,
        Low: requests.filter(r => r.priority === 'Low').length
      },
      byStatus: {},
      byMonth: {}
    }

    // Group by status
    requests.forEach(req => {
      const statusName = req.statusId?.name || 'Unknown'
      stats.byStatus[statusName] = (stats.byStatus[statusName] || 0) + 1

      const month = new Date(req.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'short' })
      stats.byMonth[month] = (stats.byMonth[month] || 0) + 1
    })

    console.log('Stats:', stats)

    res.json({
      success: true,
      data: {
        requests,
        stats,
        filters: { startDate, endDate, status, approvalStatus, department }
      }
    })

  } catch (error) {
    console.error('Error generating HOD report:', error)
    res.status(500).json({ success: false, message: 'Failed to generate report', error: error.message })
  }
}

// Download HOD report as CSV
const downloadHodReport = async (req, res) => {
  try {
    const { startDate, endDate, status, approvalStatus, department } = req.query
    const hodUserId = req.user.id

    // Find HOD's staff record to get department
    const hodStaff = await Staff.findOne({ userId: hodUserId }).populate('serviceDeptId')
    if (!hodStaff) {
      return res.status(404).json({ success: false, message: 'HOD staff record not found' })
    }

    const hodDeptId = hodStaff.serviceDeptId?._id

    // Build query
    let query = {}
    if (hodDeptId) {
      query.serviceDeptId = hodDeptId
    }

    if (startDate || endDate) {
      query.createdAt = {}
      if (startDate) query.createdAt.$gte = new Date(startDate)
      if (endDate) query.createdAt.$lte = new Date(endDate)
    }

    if (status && status !== 'all') {
      query['statusId.name'] = { $regex: status, $options: 'i' }
    }

    if (approvalStatus && approvalStatus !== 'all') {
      query.approvalStatus = approvalStatus
    }

    if (department && department !== 'all') {
      query['serviceDeptId.name'] = { $regex: department, $options: 'i' }
    }

    const requests = await ServiceRequest.find(query)
      .populate('userId', 'name email')
      .populate('requestorId', 'name email')
      .populate('serviceDeptId', 'name')
      .populate('statusId', 'name')
      .populate('serviceRequestTypeId', 'name')
      .sort({ createdAt: -1 })

    // Generate CSV
    let csv = 'ID,Requestor,Status,Approval Status,Priority,Department,Request Type,Date Created\n'
    
    requests.forEach(req => {
      const requestorName = req.requestorId?.name || 'Unknown'
      const statusName = req.statusId?.name || 'Unknown'
      const deptName = req.serviceDeptId?.name || 'Unknown'
      const typeName = req.serviceRequestTypeId?.name || 'Unknown'
      const createdDate = new Date(req.createdAt).toLocaleDateString()
      
      csv += `"${req._id}","${requestorName}","${statusName}","${req.approvalStatus || 'Pending'}","${req.priority || 'Normal'}","${deptName}","${typeName}","${createdDate}"\n`
    })

    // Set response headers
    res.setHeader('Content-Type', 'text/csv')
    res.setHeader('Content-Disposition', `attachment; filename="HOD_Report_${new Date().toISOString().split('T')[0]}.csv"`)
    res.send(csv)

  } catch (error) {
    console.error('Error downloading HOD report:', error)
    res.status(500).json({ success: false, message: 'Failed to download report' })
  }
}

module.exports = {
  getHodReport,
  downloadHodReport
}