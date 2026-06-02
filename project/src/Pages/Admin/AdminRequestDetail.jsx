import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { serviceRequestAPI } from '../../utils/api'

function AdminRequestDetail() {
  const { requestId } = useParams()
  const navigate = useNavigate()
  const [request, setRequest] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)

  // Fetch request details
  useEffect(() => {
    const fetchRequest = async () => {
      try {
        const response = await serviceRequestAPI.getById(requestId)
        
        if (response.success && response.data) {
          setRequest(response.data)
        } else {
          setError('Request not found')
        }
      } catch (err) {
        setError('Failed to load request details')
        console.error('Error:', err)
      } finally {
        setLoading(false)
      }
    }

    fetchRequest()
  }, [requestId])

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

  const handleDeleteRequest = async () => {
    try {
      const response = await serviceRequestAPI.delete(requestId)
      if (response.success) {
        navigate('/admin/all-requests')
      } else {
        setError('Failed to delete request')
      }
    } catch (err) {
      setError('Error deleting request')
      console.error('Error:', err)
    }
  }

  if (loading) {
    return (
      <div>
        <button className="btn btn-outline-secondary mb-3" onClick={() => navigate('/admin/all-requests')}>
          ← Back
        </button>
        <p className="text-muted">Loading request details...</p>
      </div>
    )
  }

  if (error || !request) {
    return (
      <div>
        <button className="btn btn-outline-secondary mb-3" onClick={() => navigate('/admin/all-requests')}>
          ← Back
        </button>
        <div className="alert alert-danger">
          {error || 'Request not found'}
        </div>
      </div>
    )
  }

  return (
    <div>
      <button className="btn btn-outline-secondary mb-3" onClick={() => navigate('/admin/all-requests')}>
        ← Back to Requests
      </button>

      {error && (
        <div className="alert alert-danger alert-dismissible fade show" role="alert">
          {error}
          <button type="button" className="btn-close" onClick={() => setError('')}></button>
        </div>
      )}

      <div className="row">
        <div className="col-lg-8">
          <div className="card shadow-sm border-0 mb-4">
            <div className="card-header bg-primary text-white fw-bold">
              Request Details
            </div>
            <div className="card-body">
              <div className="mb-4">
                <h5 className="fw-bold mb-2">Request #: {request.serviceRequestNo}</h5>
                <p className="text-muted mb-0">
                  Created: {new Date(request.createdAt).toLocaleString()}
                </p>
              </div>

              <div className="mb-4">
                <h6 className="fw-bold text-muted">Title</h6>
                <h4 className="mb-3">{request.title}</h4>
              </div>

              <div className="mb-4">
                <h6 className="fw-bold text-muted">Description</h6>
                <p className="mb-3">{request.description}</p>
              </div>

              <div className="row mb-4">
                <div className="col-md-6">
                  <h6 className="fw-bold text-muted">Status</h6>
                  <p className="mb-0">
                    {getStatusBadge(request.statusId)}
                  </p>
                </div>
                <div className="col-md-6">
                  <h6 className="fw-bold text-muted">Priority</h6>
                  <p className="mb-0">
                    {getPriorityBadge(request.priorityLevel)}
                  </p>
                </div>
              </div>

              <div className="row">
                <div className="col-md-6">
                  <h6 className="fw-bold text-muted">Requester Name</h6>
                  <p className="mb-0">{request.userId?.name || 'Unknown'}</p>
                </div>
                <div className="col-md-6">
                  <h6 className="fw-bold text-muted">Assigned To</h6>
                  <p className="mb-0">
                    {request.assignedToUserId?.name || 'Not Assigned Yet'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="col-lg-4">
          <div className="card shadow-sm border-0 bg-light mb-3">
            <div className="card-body">
              <h5 className="card-title fw-bold mb-3">Request Summary</h5>
              <ul className="list-unstyled">
                <li className="mb-2">
                  <span className="text-muted">Type:</span> 
                  <br />
                  {request.serviceRequestTypeId ? 'Service Request' : 'General Request'}
                </li>
                <li className="mb-2">
                  <span className="text-muted">Created:</span>
                  <br />
                  {new Date(request.createdAt).toLocaleDateString()}
                </li>
                <li className="mb-2">
                  <span className="text-muted">Current Status:</span>
                  <br />
                  {getStatusBadge(request.statusId)}
                </li>
                <li>
                  <span className="text-muted">Priority Level:</span>
                  <br />
                  {getPriorityBadge(request.priorityLevel)}
                </li>
              </ul>
            </div>
          </div>

          <div className="card shadow-sm border-0 border-danger">
            <div className="card-body">
              <h6 className="card-title fw-bold text-danger mb-3">Admin Actions</h6>
              <button 
                className="btn btn-danger btn-sm w-100"
                onClick={() => setShowDeleteConfirm(true)}
              >
                Delete Request
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="modal d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header bg-danger text-white">
                <h5 className="modal-title">Confirm Delete</h5>
                <button
                  type="button"
                  className="btn-close btn-close-white"
                  onClick={() => setShowDeleteConfirm(false)}
                ></button>
              </div>
              <div className="modal-body">
                <p>Are you sure you want to delete this request?</p>
                <p className="fw-bold text-danger">{request.serviceRequestNo} - {request.title}</p>
                <p className="text-muted small">This action cannot be undone.</p>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowDeleteConfirm(false)}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn btn-danger"
                  onClick={handleDeleteRequest}
                >
                  Delete Request
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default AdminRequestDetail
