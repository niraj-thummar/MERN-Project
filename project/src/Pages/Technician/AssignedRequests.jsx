import { useState, useEffect } from 'react'
import RequestDetailModal from '../../Components/RequestDetailModal'
import UpdateRequestModal from '../../Components/UpdateRequestModal'

function AssignedRequests() {
  const [requests, setRequests] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [selectedRequestId, setSelectedRequestId] = useState(null)
  const [updateModalOpen, setUpdateModalOpen] = useState(false)
  const [selectedRequestForUpdate, setSelectedRequestForUpdate] = useState(null)

  // Fetch assigned requests on component mount
  useEffect(() => {
    const fetchRequests = async () => {
      try {
        const token = localStorage.getItem('token')
        const response = await fetch(`${import.meta.env.VITE_API_URL}/service-requests`, {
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

  const handleViewClick = (requestId) => {
    setSelectedRequestId(requestId)
    setModalOpen(true)
  }

  const handleCloseModal = () => {
    setModalOpen(false)
    setSelectedRequestId(null)
  }

  const handleUpdateClick = (requestId) => {
    setSelectedRequestForUpdate(requestId)
    setUpdateModalOpen(true)
  }

  const handleCloseUpdateModal = () => {
    setUpdateModalOpen(false)
    setSelectedRequestForUpdate(null)
  }

  const handleUpdateSuccess = () => {
    // Refresh the requests list after successful update
    const fetchAssignedRequests = async () => {
      try {
        const token = localStorage.getItem('token')
        const response = await fetch(`${import.meta.env.VITE_API_URL}/service-requests/assigned`, {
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
        console.error('Error fetching requests:', err)
      }
    }
    fetchAssignedRequests()
  }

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

  return (
    <>
      <h2 className="mb-4 fw-bold">User Requests</h2>

      {error && (
        <div className="alert alert-danger alert-dismissible fade show" role="alert">
          {error}
          <button type="button" className="btn-close" onClick={() => setError('')}></button>
        </div>
      )}

      <div className="card shadow-sm border-0">
        <div className="card-header bg-primary text-white fw-bold">
          All User Requests
        </div>
        <div className="card-body">
          {loading ? (
            <p className="text-muted text-center">Loading requests...</p>
          ) : requests.length === 0 ? (
            <p className="text-muted text-center">No requests found.</p>
          ) : (
            <table className="table table-striped table-hover">
              <thead className="table-dark">
                <tr>
                  <th>Request ID</th>
                  <th>Title</th>
                  <th>Requestor</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Assigned Date</th>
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
                      <strong>{request.requestorId?.name || request.userId?.name || request.requestorName || request.requestor || 'Unknown'}</strong>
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
                      {new Date(request.assignedDateTime || request.statusDateTime || request.assignedDate).toLocaleDateString()}
                    </td>
                    <td>
                      <button 
                        className="btn btn-sm btn-outline-primary me-2" 
                        title="View details"
                        onClick={() => handleViewClick(request._id || request.id)}
                      >
                        View
                      </button>
                      <button 
                        className="btn btn-sm btn-outline-success"
                        title="Update request status"
                        onClick={() => handleUpdateClick(request._id || request.id)}
                      >
                        Update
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

      {/* Update Request Modal */}
      <UpdateRequestModal 
        isOpen={updateModalOpen}
        requestId={selectedRequestForUpdate}
        onClose={handleCloseUpdateModal}
        onUpdateSuccess={handleUpdateSuccess}
      />
    </>
  )
}

export default AssignedRequests
