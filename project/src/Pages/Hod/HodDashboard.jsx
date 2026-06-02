import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { serviceRequestAPI } from '../../utils/api'

function HodDashboard() {
  const navigate = useNavigate()
  const [requests, setRequests] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [stats, setStats] = useState({
    totalRequests: 0,
    pendingApproval: 0,
    approved: 0,
    rejected: 0
  })

  useEffect(() => {
    loadRequests()
  }, [])

  const loadRequests = async () => {
    try {
      setLoading(true)
      const response = await serviceRequestAPI.getAll()

      if (response.success && response.data) {
        setRequests(response.data)
        
        // Calculate stats
        const total = response.data.length
        const pending = response.data.filter(r => {
          const statusName = r.statusId?.name?.toLowerCase() || r.statusId?.systemName?.toLowerCase() || ''
          return statusName.includes('open') || statusName.includes('pending')
        }).length
        const approved = response.data.filter(r => 
          r.approvalStatus === 'Approved'
        ).length
        const rejected = response.data.filter(r => 
          r.approvalStatus === 'Rejected'
        ).length

        setStats({
          totalRequests: total,
          pendingApproval: pending,
          approved: approved,
          rejected: rejected
        })
      } else {
        setError(response.message || 'Failed to load requests')
      }
    } catch (err) {
      console.error('Error loading requests:', err)
      setError('Error loading requests')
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
    if (statusLower.includes('approved')) {
      return <span className="badge bg-success">{statusName}</span>
    }
    if (statusLower.includes('rejected')) {
      return <span className="badge bg-danger">{statusName}</span>
    }
    if (statusLower.includes('progress')) {
      return <span className="badge bg-info">{statusName}</span>
    }
    return <span className="badge bg-secondary">{statusName}</span>
  }

  const getPriorityBadge = (priority) => {
    if (!priority) return null
    
    const priorityLower = priority.toLowerCase()
    if (priorityLower === 'high') {
      return <span className="badge bg-danger">{priority}</span>
    }
    if (priorityLower === 'medium') {
      return <span className="badge bg-warning text-dark">{priority}</span>
    }
    if (priorityLower === 'low') {
      return <span className="badge bg-success">{priority}</span>
    }
    return <span className="badge bg-secondary">{priority}</span>
  }

  if (loading) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
        <p className="text-muted mt-3">Loading dashboard data...</p>
      </div>
    )
  }

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="fw-bold">HOD Dashboard</h2>
        <button 
          className="btn btn-outline-primary"
          onClick={loadRequests}
        >
          🔄 Refresh
        </button>
      </div>

      {error && (
        <div className="alert alert-danger alert-dismissible fade show" role="alert">
          {error}
          <button 
            type="button" 
            className="btn-close" 
            onClick={() => setError('')}
          ></button>
        </div>
      )}

      {/* Stats Cards */}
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
              <h6 className="text-muted mb-2">Pending Approval</h6>
              <h3 className="text-warning">{stats.pendingApproval}</h3>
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
              <h6 className="text-muted mb-2">Rejected</h6>
              <h3 className="text-danger">{stats.rejected}</h3>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Requests Table */}
      <div className="card shadow-sm border-0">
        <div className="card-header bg-primary text-white fw-bold">
          Recent Requests Pending Approval
        </div>
        <div className="card-body">
          {requests.length === 0 ? (
            <div className="text-center text-muted py-4">
              <p>No requests found</p>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover">
                <thead className="table-light">
                  <tr>
                    <th>Request ID</th>
                    <th>Title</th>
                    <th>Requestor</th>
                    <th>Submitted Date</th>
                    <th>Priority</th>
                    <th>Approval Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {requests.slice(0, 10).map(req => (
                    <tr key={req._id}>
                      <td><small className="text-muted">#{String(req._id).slice(-6).toUpperCase()}</small></td>
                      <td className="fw-500">{req.title}</td>
                      <td>{(req.requestorId?.name || req.userId?.name) || 'N/A'}</td>
                      <td>
                        <small className="text-muted">
                          {new Date(req.createdAt).toLocaleDateString()}
                        </small>
                      </td>
                      <td>
                        {req.priorityLevel ? getPriorityBadge(req.priorityLevel) : (req.priority ? getPriorityBadge(req.priority) : 'N/A')}
                      </td>
                      <td>
                        {req.approvalStatus === 'Approved' ? (
                          <span className="badge bg-success">✅ Approved</span>
                        ) : req.approvalStatus === 'Rejected' ? (
                          <span className="badge bg-danger">❌ Rejected</span>
                        ) : (
                          <span className="badge bg-warning text-dark">⏳ Pending</span>
                        )}
                      </td>
                      <td>
                        <button 
                          className="btn btn-sm btn-info text-white"
                          onClick={() => navigate(`/hod/request/${req._id}`)}
                          title="Review this request"
                        >
                          👁️ Review
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </>
  )
}

export default HodDashboard
