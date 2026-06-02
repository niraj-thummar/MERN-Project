import { useState, useEffect } from 'react'
import { useAuth } from '../../Context/AuthContext'
import RequestDetailModal from '../../Components/RequestDetailModal'

function TechnicianDashboard() {
  const { user } = useAuth()
  const [allRequests, setAllRequests] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [filterStatus, setFilterStatus] = useState('All')
  const [filterApproval, setFilterApproval] = useState('All')
  const [selectedRequestId, setSelectedRequestId] = useState(null)
  const [showDetailModal, setShowDetailModal] = useState(false)

  useEffect(() => {
    fetchAllRequests()
  }, [])

  const fetchAllRequests = async () => {
    try {
      setLoading(true)
      setError(null)
      const token = localStorage.getItem('token')
      
      const response = await fetch(`${import.meta.env.VITE_API_URL}/service-requests`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })

      if (!response.ok) {
        throw new Error('Failed to fetch service requests')
      }

      const data = await response.json()
      setAllRequests(data.data || [])
    } catch (err) {
      setError(err.message)
      console.error('Error fetching requests:', err)
    } finally {
      setLoading(false)
    }
  }

  const getApprovalBadgeColor = (approvalStatus) => {
    switch(approvalStatus) {
      case 'Approved':
        return 'success'
      case 'Rejected':
        return 'danger'
      case 'Pending':
      default:
        return 'warning'
    }
  }

  const handleViewRequest = (requestId) => {
    setSelectedRequestId(requestId)
    setShowDetailModal(true)
  }

  const handleCloseModal = () => {
    setShowDetailModal(false)
    setSelectedRequestId(null)
  }

  const getStatusBadgeColor = (status) => {
    if (!status) return 'secondary'
    const name = status.name?.toLowerCase() || ''
    if (name.includes('open') || name.includes('new')) return 'info'
    if (name.includes('in progress') || name.includes('assigned')) return 'primary'
    if (name.includes('completed') || name.includes('closed')) return 'success'
    if (name.includes('pending')) return 'warning'
    return 'secondary'
  }

  const getPriorityBadgeColor = (priority) => {
    switch(priority?.toLowerCase()) {
      case 'high':
        return 'danger'
      case 'medium':
        return 'warning'
      case 'low':
      default:
        return 'info'
    }
  }

  const calculateStats = () => {
    const requests = allRequests
    const total = requests.length
    const approved = requests.filter(r => r.approvalStatus === 'Approved').length
    const pending = requests.filter(r => r.approvalStatus === 'Pending').length
    const rejected = requests.filter(r => r.approvalStatus === 'Rejected').length
    
    return { total, approved, pending, rejected }
  }

  const getFilteredRequests = () => {
    const requests = allRequests
    return requests.filter(request => {
      const statusMatch = filterStatus === 'All' || request.approvalStatus === filterStatus
      const approvalMatch = filterApproval === 'All' || request.approvalStatus === filterApproval
      return statusMatch && approvalMatch
    })
  }

  const stats = calculateStats()
  const filteredRequests = getFilteredRequests()

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A'
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  if (loading) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
        <p className="mt-3">Loading assigned requests...</p>
      </div>
    )
  }

  return (
    <>
      <h2 className="mb-4 fw-bold">Technician Dashboard</h2>

      {error && (
        <div className="alert alert-danger alert-dismissible fade show" role="alert">
          {error}
          <button type="button" className="btn-close" onClick={() => setError(null)}></button>
        </div>
      )}

      <div className="row mb-4">
        <div className="col-md-6 col-lg-3 mb-3">
          <div className="card shadow-sm border-0">
            <div className="card-body text-center">
              <h6 className="text-muted mb-2">Total Requests</h6>
              <h3 className="text-info">{stats.total}</h3>
            </div>
          </div>
        </div>

        <div className="col-md-6 col-lg-3 mb-3">
          <div className="card shadow-sm border-0">
            <div className="card-body text-center">
              <h6 className="text-muted mb-2">Approved</h6>
              <h3 className="text-success">{stats.approved}</h3>
            </div>
          </div>
        </div>

        <div className="col-md-6 col-lg-3 mb-3">
          <div className="card shadow-sm border-0">
            <div className="card-body text-center">
              <h6 className="text-muted mb-2">Pending</h6>
              <h3 className="text-warning">{stats.pending}</h3>
            </div>
          </div>
        </div>

        <div className="col-md-6 col-lg-3 mb-3">
          <div className="card shadow-sm border-0">
            <div className="card-body text-center">
              <h6 className="text-muted mb-2">Rejected</h6>
              <h3 className="text-danger">{stats.rejected}</h3>
            </div>
          </div>
        </div>
      </div>

      <div className="card shadow-sm border-0">
        <div className="card-header bg-primary text-white fw-bold d-flex justify-content-between align-items-center">
          <h5 className="mb-0">User Requests</h5>
          <button 
            className="btn btn-sm btn-light"
            onClick={() => {
              fetchAllRequests()
            }}
            disabled={loading}
          >
            🔄 Refresh
          </button>
        </div>
        <div className="card-body">
          {allRequests.length === 0 ? (
            <div className="alert alert-info mb-0" role="alert">
              No service requests found.
            </div>
          ) : (
            <>
              <div className="row mb-3">
                <div className="col-md-6">
                  <label className="form-label">Filter by Approval Status:</label>
                  <select 
                    className="form-select"
                    value={filterApproval}
                    onChange={(e) => setFilterApproval(e.target.value)}
                  >
                    <option value="All">All</option>
                    <option value="Pending">Pending</option>
                    <option value="Approved">Approved</option>
                    <option value="Rejected">Rejected</option>
                  </select>
                </div>
              </div>

              <div className="table-responsive">
                <table className="table table-hover">
                  <thead className="table-light">
                    <tr>
                      <th>Request ID</th>
                      <th>Title</th>
                      <th>Requestor</th>
                      <th>Approval Status</th>
                      <th>Priority</th>
                      <th>Current Status</th>
                      <th>Assigned Date</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredRequests.length === 0 ? (
                      <tr>
                        <td colSpan="8" className="text-center text-muted py-4">
                          No requests match the selected filters
                        </td>
                      </tr>
                    ) : (
                      filteredRequests.map(request => (
                        <tr key={request._id}>
                          <td className="fw-bold">{request.serviceRequestNo}</td>
                          <td>{request.title || 'Service Request'}</td>
                          <td>{request.requestorId?.name || request.userId?.name || 'Unknown'}</td>
                          <td>
                            <span className={`badge bg-${getApprovalBadgeColor(request.approvalStatus)}`}>
                              {request.approvalStatus === 'Approved' && '✓ Approved'}
                              {request.approvalStatus === 'Pending' && '⧖ Pending'}
                              {request.approvalStatus === 'Rejected' && '✕ Rejected'}
                            </span>
                          </td>
                          <td>
                            <span className={`badge bg-${getPriorityBadgeColor(request.priority || request.priorityLevel)}`}>
                              {request.priority || request.priorityLevel}
                            </span>
                          </td>
                          <td>
                            <span className={`badge bg-${getStatusBadgeColor(request.statusId)}`}>
                              {request.statusId?.name || 'Unassigned'}
                            </span>
                          </td>
                          <td>{formatDate(request.assignedDateTime || request.statusDateTime || request.createdAt)}</td>
                          <td>
                            <div className="btn-group" role="group">
                              <button 
                                className="btn btn-sm btn-outline-primary"
                                onClick={() => handleViewRequest(request._id)}
                              >
                                View
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Request Detail Modal */}
      <RequestDetailModal 
        isOpen={showDetailModal}
        requestId={selectedRequestId}
        onClose={handleCloseModal}
      />
    </>
  )
}

export default TechnicianDashboard
