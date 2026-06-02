import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { serviceRequestAPI, userAPI } from '../../utils/api'

function AdminDashboard() {
  const navigate = useNavigate()
  const [requests, setRequests] = useState([])
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showRejectModal, setShowRejectModal] = useState(false)
  const [selectedRejection, setSelectedRejection] = useState(null)
  const [stats, setStats] = useState({
    totalRequests: 0,
    pendingRequests: 0,
    approvedRequests: 0,
    rejectedRequests: 0,
    activeUsers: 0
  })

  console.log('AdminDashboard Component Rendered')

  // Fetch data on mount
  useEffect(() => {
    console.log('AdminDashboard useEffect hook called')
    loadData()
  }, [])

  const loadData = async () => {
    try {
      setLoading(true)
      const [reqRes, usersRes] = await Promise.all([
        serviceRequestAPI.getAll(),
        userAPI.getAll()
      ])

      console.log('AdminDashboard API Responses:', { reqRes, usersRes })

      // Handle requests data
      if (reqRes.success && reqRes.data) {
        setRequests(reqRes.data)
        
        // Calculate stats based on approvalStatus
        const total = reqRes.data.length
        const pending = reqRes.data.filter(r => r.approvalStatus === 'Pending').length
        const approved = reqRes.data.filter(r => r.approvalStatus === 'Approved').length
        const rejected = reqRes.data.filter(r => r.approvalStatus === 'Rejected').length

        setStats(prev => ({
          ...prev,
          totalRequests: total,
          pendingRequests: pending,
          approvedRequests: approved,
          rejectedRequests: rejected,
        }))
      } else if (!reqRes.success) {
        setError(reqRes.message || 'Failed to load requests')
      }

      // Handle users data
      if (usersRes.success && usersRes.data) {
        setUsers(usersRes.data)
        setStats(prev => ({
          ...prev,
          activeUsers: usersRes.data.length
        }))
      } else if (!usersRes.success) {
        setError(usersRes.message || 'Failed to load users')
      }
    } catch (err) {
      setError('Failed to load dashboard data: ' + err.message)
      console.error('Error:', err)
    } finally {
      setLoading(false)
    }
  }

  const getStatusBadge = (status) => {
    if (!status) return <span className="badge bg-secondary">Unknown</span>
    
    const statusName = status.name || status.systemName || status
    const statusLower = statusName.toLowerCase()
    
    if (statusLower.includes('open') || statusLower.includes('pending')) {
      return <span className="badge bg-warning text-dark">{statusName}</span>
    }
    if (statusLower.includes('progress')) {
      return <span className="badge bg-info">{statusName}</span>
    }
    if (statusLower.includes('closed') || statusLower.includes('completed')) {
      return <span className="badge bg-success">{statusName}</span>
    }
    return <span className="badge bg-secondary">{statusName}</span>
  }

  const getPriorityBadge = (priority) => {
    if (!priority) return null
    
    const priorityLower = priority.toLowerCase()
    if (priorityLower === 'high') {
      return <span className="badge bg-danger ms-2">{priority}</span>
    }
    if (priorityLower === 'medium') {
      return <span className="badge bg-warning text-dark ms-2">{priority}</span>
    }
    if (priorityLower === 'low') {
      return <span className="badge bg-success ms-2">{priority}</span>
    }
    return <span className="badge bg-secondary ms-2">{priority}</span>
  }

  const handleViewRequest = (requestId) => {
    navigate(`/admin/request/${requestId}`)
  }

  return (
    <>
      <h2 className="mb-4 fw-bold">Admin Dashboard</h2>

      {error && (
        <div className="alert alert-danger alert-dismissible fade show" role="alert">
          {error}
          <button type="button" className="btn-close" onClick={() => setError('')}></button>
        </div>
      )}

      <div className="row mb-4">
        <div className="col-md-6 col-lg-3 mb-3">
          <div className="card shadow-sm border-0">
            <div className="card-body text-center">
              <h6 className="text-muted mb-2">Total Requests</h6>
              <h3 className="text-primary">{stats.totalRequests}</h3>
            </div>
          </div>
        </div>

        <div className="col-md-6 col-lg-3 mb-3">
          <div className="card shadow-sm border-0">
            <div className="card-body text-center">
              <h6 className="text-muted mb-2">⏳ Pending</h6>
              <h3 className="text-warning">{stats.pendingRequests}</h3>
            </div>
          </div>
        </div>

        <div className="col-md-6 col-lg-3 mb-3">
          <div className="card shadow-sm border-0">
            <div className="card-body text-center">
              <h6 className="text-muted mb-2">✅ Approved</h6>
              <h3 className="text-success">{stats.approvedRequests}</h3>
            </div>
          </div>
        </div>

        <div className="col-md-6 col-lg-3 mb-3">
          <div className="card shadow-sm border-0">
            <div className="card-body text-center">
              <h6 className="text-muted mb-2">❌ Rejected</h6>
              <h3 className="text-danger">{stats.rejectedRequests}</h3>
            </div>
          </div>
        </div>
      </div>

      <div className="card shadow-sm border-0">
        <div className="card-header bg-primary text-white fw-bold">
          All Service Requests
        </div>
        <div className="card-body">
          {loading ? (
            <p className="text-muted text-center">Loading requests...</p>
          ) : requests.length === 0 ? (
            <p className="text-muted text-center">No requests found</p>
          ) : (
            <div className="table-responsive">
              <table className="table table-striped table-hover">
                <thead className="table-dark">
                  <tr>
                    <th>Request #</th>
                    <th>Title</th>
                    <th>Requester</th>
                    <th>Approval Status</th>
                    <th>Priority</th>
                    <th>Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {requests.slice(0, 10).map(request => (
                    <tr key={request._id}>
                      <td className="fw-bold">{request.serviceRequestNo || request._id?.slice(-6)}</td>
                      <td>
                        <strong>{request.title}</strong>
                        <br />
                        <small className="text-muted">{request.description?.substring(0, 40)}...</small>
                      </td>
                      <td>{request.requestorId?.name || request.userId?.name || 'Unknown'}</td>
                      <td>
                        {request.approvalStatus === 'Approved' && (
                          <span className="badge bg-success">✅ Approved</span>
                        )}
                        {request.approvalStatus === 'Rejected' && (
                          <span className="badge bg-danger">❌ Rejected</span>
                        )}
                        {request.approvalStatus === 'Pending' && (
                          <span className="badge bg-warning text-dark">⏳ Pending</span>
                        )}
                      </td>
                      <td>
                        {request.priority === 'High' ? (
                          <span className="badge bg-danger">High</span>
                        ) : request.priority === 'Medium' ? (
                          <span className="badge bg-warning text-dark">Medium</span>
                        ) : (
                          <span className="badge bg-info">Low</span>
                        )}
                      </td>
                      <td>
                        {new Date(request.createdAt).toLocaleDateString()}
                      </td>
                      <td>
                        {request.approvalStatus === 'Rejected' && (
                          <button 
                            className="btn btn-sm btn-outline-danger"
                            onClick={() => {
                              setSelectedRejection(request)
                              setShowRejectModal(true)
                            }}
                          >
                            📋 View Reason
                          </button>
                        )}
                        {request.approvalStatus === 'Approved' && (
                          <button 
                            className="btn btn-sm btn-outline-success"
                            onClick={() => handleViewRequest(request._id)}
                          >
                            View
                          </button>
                        )}
                        {request.approvalStatus === 'Pending' && (
                          <button 
                            className="btn btn-sm btn-outline-primary"
                            onClick={() => handleViewRequest(request._id)}
                          >
                            View
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Rejection Reason Modal */}
      {showRejectModal && selectedRejection && (
        <div className="modal d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-lg">
            <div className="modal-content">
              <div className="modal-header bg-danger text-white">
                <h5 className="modal-title">❌ Request Rejection Details</h5>
                <button type="button" className="btn-close btn-close-white" onClick={() => setShowRejectModal(false)}></button>
              </div>
              <div className="modal-body">
                <div className="card mb-3">
                  <div className="card-body">
                    <h6 className="card-title">Request Information</h6>
                    <p className="mb-2"><strong>Request ID:</strong> {selectedRejection.serviceRequestNo}</p>
                    <p className="mb-2"><strong>Title:</strong> {selectedRejection.title}</p>
                    <p className="mb-2"><strong>Description:</strong> {selectedRejection.description}</p>
                    <p className="mb-2"><strong>Requester:</strong> {selectedRejection.requestorId?.name || selectedRejection.userId?.name}</p>
                    <p className="mb-0"><strong>Created Date:</strong> {new Date(selectedRejection.createdAt).toLocaleString()}</p>
                  </div>
                </div>

                <div className="card border-danger">
                  <div className="card-header bg-danger text-white">
                    <h6 className="mb-0">Rejection Reason</h6>
                  </div>
                  <div className="card-body">
                    <p className="text-danger fw-bold mb-3">Status: ❌ REJECTED</p>
                    <div className="alert alert-light border border-danger">
                      <p className="mb-0">{selectedRejection.approvalRemark || 'No reason provided'}</p>
                    </div>
                    {selectedRejection.approvalDateTime && (
                      <div className="mt-3 text-muted">
                        <small>
                          <strong>Rejected On:</strong> {new Date(selectedRejection.approvalDateTime).toLocaleString()}
                          <br />
                          <strong>Rejected By:</strong> {selectedRejection.approvedByUserId?.name || 'Admin'}
                        </small>
                      </div>
                    )}
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowRejectModal(false)}>
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

export default AdminDashboard
