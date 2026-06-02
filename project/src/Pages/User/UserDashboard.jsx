import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'

function UserDashboard() {
  const [requests, setRequests] = useState([])
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    completed: 0
  })
  const navigate = useNavigate()

  // Fetch requests on mount
  useEffect(() => {
    const fetchRequests = async () => {
      try {
        const token = localStorage.getItem('token')
        const response = await fetch(`${import.meta.env.VITE_API_URL}/service-requests/my`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        })
        const data = await response.json()
        
        const requestsList = data.data || (Array.isArray(data) ? data : [])
        setRequests(requestsList)

        // Calculate stats
        const total = requestsList.length
        const pending = requestsList.filter(r => {
          const status = r.statusId?.name || r.statusId?.systemName || ''
          return status.toLowerCase().includes('pending') || status.toLowerCase().includes('open')
        }).length
        const completed = requestsList.filter(r => {
          const status = r.statusId?.name || r.statusId?.systemName || ''
          return status.toLowerCase().includes('closed') || status.toLowerCase().includes('completed')
        }).length

        setStats({ total, pending, completed })
      } catch (err) {
        console.error('Error fetching requests:', err)
      } finally {
        setLoading(false)
      }
    }

    fetchRequests()
  }, [])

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

  const getApprovalBadge = (approvalStatus) => {
    if (!approvalStatus) return <span className="badge bg-secondary">Pending</span>
    
    const status = approvalStatus.toLowerCase()
    
    if (status === 'approved') {
      return <span className="badge bg-success">✓ Approved</span>
    }
    if (status === 'rejected') {
      return <span className="badge bg-danger">✕ Rejected</span>
    }
    if (status === 'pending') {
      return <span className="badge bg-warning text-dark">⧖ Pending</span>
    }
    return <span className="badge bg-secondary">{approvalStatus}</span>
  }

  const handleViewRequest = (requestId) => {
    navigate(`/user/request/${requestId}`)
  }

  return (
    <>
      <h2 className="mb-4 fw-bold">Requestor Dashboard</h2>

      <div className="row mb-4">
        <div className="col-md-4 mb-3">
          <div className="card shadow-sm border-0">
            <div className="card-body text-center">
              <h6 className="text-muted mb-2">Total Requests</h6>
              <h3 className="text-primary">{stats.total}</h3>
            </div>
          </div>
        </div>

        <div className="col-md-4 mb-3">
          <div className="card shadow-sm border-0">
            <div className="card-body text-center">
              <h6 className="text-muted mb-2">Pending</h6>
              <h3 className="text-warning">{stats.pending}</h3>
            </div>
          </div>
        </div>

        <div className="col-md-4 mb-3">
          <div className="card shadow-sm border-0">
            <div className="card-body text-center">
              <h6 className="text-muted mb-2">Completed</h6>
              <h3 className="text-success">{stats.completed}</h3>
            </div>
          </div>
        </div>
      </div>

      <div className="card shadow-sm border-0">
        <div className="card-header bg-primary text-white d-flex justify-content-between align-items-center">
          <span className="fw-bold">My Requests</span>
          <Link to="/user/add-request" className="btn btn-light btn-sm">Add New Request</Link>
        </div>
        <div className="card-body">
          {loading ? (
            <p className="text-muted text-center">Loading requests...</p>
          ) : requests.length === 0 ? (
            <p className="text-muted text-center">No requests yet. <Link to="/user/add-request">Create one</Link></p>
          ) : (
            <table className="table table-striped table-hover">
              <thead className="table-dark">
                <tr>
                  <th>Request #</th>
                  <th>Title</th>
                  <th>HOD Approval</th>
                  <th>Status</th>
                  <th>Priority</th>
                  <th>Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {requests.map(request => (
                  <tr key={request._id}>
                    <td className="fw-bold">{request.serviceRequestNo}</td>
                    <td>
                      <div>{request.title}</div>
                      {request.remark && (
                        <small className="text-muted d-block mt-1">
                          <i className="bi bi-chat-left-text"></i> {request.remark}
                        </small>
                      )}
                    </td>
                    <td>{getApprovalBadge(request.approvalStatus)}</td>
                    <td>{getStatusBadge(request.statusId)}</td>
                    <td>
                      {request.priorityLevel && (
                        <span className={`badge ${
                          request.priorityLevel === 'High' ? 'bg-danger' :
                          request.priorityLevel === 'Medium' ? 'bg-warning text-dark' :
                          'bg-success'
                        }`}>
                          {request.priorityLevel}
                        </span>
                      )}
                    </td>
                    <td>{new Date(request.statusDateTime || request.createdAt).toLocaleDateString()}</td>
                    <td>
                      <button 
                        className="btn btn-sm btn-outline-primary"
                        onClick={() => handleViewRequest(request._id)}
                      >
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </>
  )
}

export default UserDashboard
