import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'

function MyRequests() {
  const navigate = useNavigate()
  const [requests, setRequests] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Fetch user requests on component mount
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
        
        if (data.success && data.data) {
          setRequests(data.data)
        } else if (Array.isArray(data)) {
          setRequests(data)
        }
      } catch (err) {
        setError('Failed to load requests. Please try again.')
        console.error('Error fetching requests:', err)
      } finally {
        setLoading(false)
      }
    }

    fetchRequests()
  }, [])

  const getStatusBadge = (status) => {
    if (!status) return <span className="badge bg-secondary">Unknown</span>
    
    const statusName = status.name || status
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

  return (
    <>
      <h2 className="mb-4 fw-bold">My Requests</h2>

      {error && (
        <div className="alert alert-danger alert-dismissible fade show" role="alert">
          {error}
          <button type="button" className="btn-close" onClick={() => setError('')}></button>
        </div>
      )}

      <div className="card shadow-sm border-0">
        <div className="card-header bg-primary text-white fw-bold">
          Service Requests
        </div>
        <div className="card-body">
          {loading ? (
            <p className="text-muted text-center">Loading requests...</p>
          ) : requests.length === 0 ? (
            <p className="text-muted text-center">No requests found. Create one to get started!</p>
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
                  <tr key={request._id || request.id}>
                    <td className="fw-bold">{request.serviceRequestNo || '#' + String(request.id).padStart(4, '0')}</td>
                    <td>
                      <div>
                        <strong>{request.title}</strong>
                        {request.remark && (
                          <div>
                            <small className="text-muted d-block mt-1">
                              <i className="bi bi-chat-left-text"></i> {request.remark}
                            </small>
                          </div>
                        )}
                      </div>
                      <small className="text-muted">{request.description?.substring(0, 50)}...</small>
                    </td>
                    <td>
                      {getApprovalBadge(request.approvalStatus)}
                    </td>
                    <td>
                      {getStatusBadge(request.statusId || request.status)}
                    </td>
                    <td>
                      {getPriorityBadge(request.priorityLevel)}
                    </td>
                    <td>
                      {new Date(request.statusDateTime || request.createdAt).toLocaleDateString()}
                    </td>
                    <td>
                      <button 
                        className="btn btn-sm btn-outline-primary" 
                        title="View details"
                        onClick={() => navigate(`/user/request/${request._id}`)}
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

export default MyRequests
