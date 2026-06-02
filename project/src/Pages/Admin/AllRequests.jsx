import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { serviceRequestAPI } from '../../utils/api'

function AllRequests() {
  const navigate = useNavigate()
  const [requests, setRequests] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Load requests on mount
  useEffect(() => {
    loadRequests()
  }, [])

  const loadRequests = async () => {
    try {
      setLoading(true)
      const response = await serviceRequestAPI.getAll()
      if (response.success && response.data) {
        setRequests(response.data)
      } else {
        setError('Failed to load requests')
      }
    } catch (err) {
      setError('Error loading requests')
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
      <h2 className="mb-4 fw-bold">All Service Requests</h2>

      {error && (
        <div className="alert alert-danger alert-dismissible fade show" role="alert">
          {error}
          <button type="button" className="btn-close" onClick={() => setError('')}></button>
        </div>
      )}

      <div className="card shadow-sm border-0">
        <div className="card-header bg-primary text-white fw-bold">
          Service Requests {!loading && `(${requests.length})`}
        </div>
        <div className="card-body">
          {loading ? (
            <p className="text-muted text-center">Loading requests...</p>
          ) : requests.length === 0 ? (
            <div className="text-center py-5 text-muted">
              <p>No service requests found.</p>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table table-striped table-hover">
                <thead className="table-dark">
                  <tr>
                    <th>Request #</th>
                    <th>Title</th>
                    <th>Requester</th>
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
                        <strong>{request.title}</strong>
                        <br />
                        <small className="text-muted">{request.description?.substring(0, 40)}...</small>
                      </td>
                      <td>{request.userId?.name || 'Unknown'}</td>
                      <td>
                        {getStatusBadge(request.statusId)}
                      </td>
                      <td>
                        {getPriorityBadge(request.priorityLevel)}
                      </td>
                      <td>{new Date(request.createdAt).toLocaleDateString()}</td>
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
            </div>
          )}
        </div>
      </div>
    </>
  )
}

export default AllRequests
