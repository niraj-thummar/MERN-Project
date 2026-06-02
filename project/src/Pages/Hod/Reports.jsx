import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'

function Reports() {
  const navigate = useNavigate()
  const [reportData, setReportData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState({
    startDate: '',
    endDate: '',
    status: 'all',
    approvalStatus: 'all'
  })

  const API_BASE_URL = 'http://localhost:5000/api'

  useEffect(() => {
    fetchReportData()
  }, [])

  const fetchReportData = async (filterParams = {}) => {
    try {
      setLoading(true)
      const token = localStorage.getItem('token')
      
      if (!token) {
        alert('No authentication token found. Please login again.')
        return
      }

      // Build query string
      const params = new URLSearchParams()
      if (filterParams.startDate || filters.startDate) params.append('startDate', filterParams.startDate || filters.startDate)
      if (filterParams.endDate || filters.endDate) params.append('endDate', filterParams.endDate || filters.endDate)
      if ((filterParams.status || filters.status) && (filterParams.status || filters.status) !== 'all') {
        params.append('status', filterParams.status || filters.status)
      }
      if ((filterParams.approvalStatus || filters.approvalStatus) && (filterParams.approvalStatus || filters.approvalStatus) !== 'all') {
        params.append('approvalStatus', filterParams.approvalStatus || filters.approvalStatus)
      }

      const url = `${API_BASE_URL}/reports/hod?${params}`
      console.log('Fetching report from:', url)

      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      })

      console.log('Response status:', response.status)

      if (!response.ok) {
        const errorData = await response.json()
        console.error('Error response:', errorData)
        throw new Error(errorData.message || 'Failed to fetch report data')
      }

      const data = await response.json()
      console.log('Report data:', data)
      
      if (data.success) {
        setReportData(data.data)
      } else {
        alert(data.message || 'Failed to load report data')
      }
    } catch (error) {
      console.error('Error fetching report:', error)
      alert('Error: ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  const handleFilterChange = (e) => {
    const { name, value } = e.target
    const newFilters = { ...filters, [name]: value }
    setFilters(newFilters)
  }

  const applyFilters = () => {
    fetchReportData(filters)
  }

  const downloadReport = async () => {
    try {
      const token = localStorage.getItem('token')
      
      // Build query string
      const params = new URLSearchParams()
      if (filters.startDate) params.append('startDate', filters.startDate)
      if (filters.endDate) params.append('endDate', filters.endDate)
      if (filters.status && filters.status !== 'all') params.append('status', filters.status)
      if (filters.approvalStatus && filters.approvalStatus !== 'all') {
        params.append('approvalStatus', filters.approvalStatus)
      }

      const response = await fetch(`${API_BASE_URL}/reports/hod/download?${params}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })

      if (!response.ok) {
        throw new Error('Failed to download report')
      }

      // Create a blob and download
      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', `HOD_Report_${new Date().toISOString().split('T')[0]}.csv`)
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)
    } catch (error) {
      console.error('Error downloading report:', error)
      alert('Failed to download report')
    }
  }

  if (loading) {
    return <div className="text-center mt-5"><div className="spinner-border" role="status"><span className="visually-hidden">Loading...</span></div></div>
  }

  const { requests = [], stats = {} } = reportData || {}

  return (
    <>
      <h2 className="mb-4 fw-bold">Reports</h2>

      {/* Filters Section */}
      <div className="card shadow-sm border-0 mb-4">
        <div className="card-header bg-light fw-bold">Filters</div>
        <div className="card-body">
          <div className="row g-3">
            <div className="col-md-3">
              <label className="form-label">Start Date</label>
              <input 
                type="date" 
                className="form-control" 
                name="startDate"
                value={filters.startDate}
                onChange={handleFilterChange}
              />
            </div>
            <div className="col-md-3">
              <label className="form-label">End Date</label>
              <input 
                type="date" 
                className="form-control" 
                name="endDate"
                value={filters.endDate}
                onChange={handleFilterChange}
              />
            </div>
            <div className="col-md-3">
              <label className="form-label">Status</label>
              <select 
                className="form-select" 
                name="status"
                value={filters.status}
                onChange={handleFilterChange}
              >
                <option value="all">All Statuses</option>
                <option value="Open">Open</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
              </select>
            </div>
            <div className="col-md-3">
              <label className="form-label">Approval Status</label>
              <select 
                className="form-select" 
                name="approvalStatus"
                value={filters.approvalStatus}
                onChange={handleFilterChange}
              >
                <option value="all">All</option>
                <option value="Pending">Pending</option>
                <option value="Approved">Approved</option>
                <option value="Rejected">Rejected</option>
              </select>
            </div>
          </div>
          <div className="mt-3">
            <button className="btn btn-primary me-2" onClick={applyFilters}>Apply Filters</button>
            <button className="btn btn-success" onClick={downloadReport}>
              <i className="bi bi-download"></i> Download Report
            </button>
          </div>
        </div>
      </div>

      {/* Statistics Section */}
      <div className="row mb-4">
        <div className="col-md-6">
          <div className="card shadow-sm border-0">
            <div className="card-header bg-info text-white fw-bold">
              Request Statistics
            </div>
            <div className="card-body">
              <div className="mb-3">
                <h6 className="text-muted">Total Requests</h6>
                <h3 className="text-primary">{stats.totalRequests || 0}</h3>
              </div>
              <div className="mb-3">
                <h6 className="text-muted">Approval Rate</h6>
                <div className="progress">
                  <div 
                    className="progress-bar bg-success" 
                    role="progressbar" 
                    style={{ width: stats.totalRequests ? `${(stats.approved / stats.totalRequests * 100).toFixed(0)}%` : '0%' }}
                  >
                    {stats.totalRequests ? `${(stats.approved / stats.totalRequests * 100).toFixed(0)}%` : '0%'}
                  </div>
                </div>
              </div>
              <div>
                <h6 className="text-muted">Priority Breakdown</h6>
                <div className="row g-2">
                  <div className="col-12">
                    <div className="d-flex justify-content-between align-items-center p-2 border-bottom">
                      <span className="fw-bold">High Priority</span>
                      <span className="badge bg-danger p-2">{stats.byPriority?.High || 0}</span>
                    </div>
                  </div>
                  <div className="col-12">
                    <div className="d-flex justify-content-between align-items-center p-2 border-bottom">
                      <span className="fw-bold">Medium Priority</span>
                      <span className="badge bg-warning text-dark p-2">{stats.byPriority?.Medium || 0}</span>
                    </div>
                  </div>
                  <div className="col-12">
                    <div className="d-flex justify-content-between align-items-center p-2">
                      <span className="fw-bold">Low Priority</span>
                      <span className="badge bg-info p-2">{stats.byPriority?.Low || 0}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="col-md-6">
          <div className="card shadow-sm border-0">
            <div className="card-header bg-primary text-white fw-bold">
              Request Approval Status Breakdown
            </div>
            <div className="card-body">
              <div className="row text-center">
                <div className="col-md-4">
                  <div className="p-3 bg-light rounded mb-2">
                    <h5 className="text-success fw-bold">✓ Approved</h5>
                    <h2 className="text-success">{stats.approved || 0}</h2>
                  </div>
                </div>
                <div className="col-md-4">
                  <div className="p-3 bg-light rounded mb-2">
                    <h5 className="text-warning fw-bold">⧖ Pending</h5>
                    <h2 className="text-warning">{stats.pendingApproval || 0}</h2>
                  </div>
                </div>
                <div className="col-md-4">
                  <div className="p-3 bg-light rounded mb-2">
                    <h5 className="text-danger fw-bold">✕ Rejected</h5>
                    <h2 className="text-danger">{stats.rejected || 0}</h2>
                  </div>
                </div>
              </div>
              <hr />
              <h6 className="text-muted">By Request Status:</h6>
              <ul className="list-unstyled">
                {Object.entries(stats.byStatus || {}).map(([status, count]) => (
                  <li key={status} className="mb-2">
                    <span className="fw-bold">{status}:</span> 
                    <span className="badge bg-secondary ms-2">{count}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Requests Table */}
      <div className="card shadow-sm border-0">
        <div className="card-header bg-secondary text-white fw-bold d-flex justify-content-between">
          <span>All Requests ({requests.length})</span>
        </div>
        <div className="card-body">
          {requests.length > 0 ? (
            <div className="table-responsive">
              <table className="table table-bordered table-hover">
                <thead className="table-dark">
                  <tr>
                    <th>Requestor</th>
                    <th>Request Type</th>
                    <th>Status</th>
                    <th>Approval Status</th>
                    <th>Priority</th>
                    <th>Date Created</th>
                  </tr>
                </thead>
                <tbody>
                  {requests.map((request) => (
                    <tr key={request._id}>
                      <td>{request.requestorId?.name || 'Unknown'}</td>
                      <td>{request.serviceRequestTypeId?.name || 'Unknown'}</td>
                      <td>
                        {request.statusId?.name === 'Completed' ? (
                          <span className="badge bg-success p-2">Completed</span>
                        ) : request.statusId?.name === 'In Progress' ? (
                          <span className="badge bg-info p-2">In Progress</span>
                        ) : (
                          <span className="badge bg-warning text-dark p-2">Open</span>
                        )}
                      </td>
                      <td>
                        {request.approvalStatus === 'Approved' ? (
                          <span className="badge bg-success p-2 fs-6">
                            ✓ Approved
                          </span>
                        ) : request.approvalStatus === 'Rejected' ? (
                          <span className="badge bg-danger p-2 fs-6">
                            ✕ Rejected
                          </span>
                        ) : (
                          <span className="badge bg-warning text-dark p-2 fs-6">
                            ⧖ Pending
                          </span>
                        )}
                      </td>
                      <td>
                        {request.priority === 'High' ? (
                          <span className="badge bg-danger p-2">High</span>
                        ) : request.priority === 'Medium' ? (
                          <span className="badge bg-warning text-dark p-2">Medium</span>
                        ) : (
                          <span className="badge bg-info p-2">Low</span>
                        )}
                      </td>
                      <td>{new Date(request.createdAt).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="alert alert-info" role="alert">
              No requests found for the selected filters.
            </div>
          )}
        </div>
      </div>
    </>
  )
}

export default Reports
