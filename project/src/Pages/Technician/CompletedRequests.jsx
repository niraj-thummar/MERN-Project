import { useState, useEffect } from 'react'
import RequestDetailModal from '../../Components/RequestDetailModal'

function CompletedRequests() {
  const [requests, setRequests] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [selectedRequestId, setSelectedRequestId] = useState(null)

  // Fetch completed requests on component mount
  useEffect(() => {
    const fetchCompletedRequests = async () => {
      try {
        const token = localStorage.getItem('token')
        const response = await fetch(`${import.meta.env.VITE_API_URL}/service-requests`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        })
        const data = await response.json()
        
        if (data.success && data.data) {
          // Filter completed requests
          const completed = data.data.filter(req => {
            const statusName = req.statusId?.name?.toLowerCase() || req.status?.toLowerCase() || ''
            return statusName.includes('completed') || statusName.includes('closed')
          })
          setRequests(completed)
        } else if (Array.isArray(data)) {
          // Filter completed requests
          const completed = data.filter(req => {
            const statusName = req.statusId?.name?.toLowerCase() || req.status?.toLowerCase() || ''
            return statusName.includes('completed') || statusName.includes('closed')
          })
          setRequests(completed)
        }
      } catch (err) {
        setError('Failed to load completed requests. Please try again.')
        console.error('Error fetching requests:', err)
      } finally {
        setLoading(false)
      }
    }

    fetchCompletedRequests()
  }, [])

  const handleViewClick = (requestId) => {
    setSelectedRequestId(requestId)
    setModalOpen(true)
  }

  const handleCloseModal = () => {
    setModalOpen(false)
    setSelectedRequestId(null)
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
      return <span className="badge bg-info">{priority}</span>
    }
    return <span className="badge bg-secondary">{priority}</span>
  }

  const getStatusBadge = (status) => {
    if (!status) return <span className="badge bg-secondary">Unknown</span>
    
    const statusName = status.name || status
    const statusLower = statusName.toLowerCase()
    
    if (statusLower.includes('completed') || statusLower.includes('closed')) {
      return <span className="badge bg-success">{statusName}</span>
    }
    return <span className="badge bg-secondary">{statusName}</span>
  }

  return (
    <>
      <h2 className="mb-4 fw-bold">Completed Requests</h2>

      {error && (
        <div className="alert alert-danger alert-dismissible fade show" role="alert">
          {error}
          <button type="button" className="btn-close" onClick={() => setError('')}></button>
        </div>
      )}

      <div className="card shadow-sm border-0">
        <div className="card-header bg-success text-white fw-bold">
          Completed Service Requests
        </div>
        <div className="card-body">
          {loading ? (
            <p className="text-muted text-center">Loading completed requests...</p>
          ) : requests.length === 0 ? (
            <p className="text-muted text-center">No completed requests found.</p>
          ) : (
            <table className="table table-striped table-hover">
              <thead className="table-dark">
                <tr>
                  <th>Request ID</th>
                  <th>Title</th>
                  <th>Requestor</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Completed Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {requests.map(request => (
                  <tr key={request._id || request.id}>
                    <td className="fw-bold">{request.serviceRequestNo || '#' + String(request.id).padStart(4, '0')}</td>
                    <td>
                      <strong>{request.title}</strong>
                      <br />
                      <small className="text-muted">{request.description?.substring(0, 50)}...</small>
                    </td>
                    <td>
                      <strong>{request.requestorId?.name || request.userId?.name || request.requestor || 'Unknown'}</strong>
                      {request.requestorId?.email && (
                        <><br /><small className="text-muted">{request.requestorId.email}</small></>
                      )}
                    </td>
                    <td>
                      {getPriorityBadge(request.priorityLevel || request.priority)}
                    </td>
                    <td>
                      {getStatusBadge(request.statusId || request.status)}
                    </td>
                    <td>
                      {new Date(request.statusDateTime || request.createdAt).toLocaleDateString()}
                    </td>
                    <td>
                      <button 
                        className="btn btn-sm btn-outline-primary" 
                        title="View details"
                        onClick={() => handleViewClick(request._id || request.id)}
                      >
                        View Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Request Detail Modal */}
      <RequestDetailModal 
        isOpen={modalOpen} 
        requestId={selectedRequestId} 
        onClose={handleCloseModal}
      />
    </>
  )
}

export default CompletedRequests
