import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'

function RequestDetails() {
  const { requestId } = useParams()
  const navigate = useNavigate()
  const [request, setRequest] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Fetch request details
  useEffect(() => {
    const fetchRequest = async () => {
      try {
        const token = localStorage.getItem('token')
        const response = await fetch(`${import.meta.env.VITE_API_URL}/service-requests/my`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        })
        const data = await response.json()
        
        const requestsList = data.data || (Array.isArray(data) ? data : [])
        const foundRequest = requestsList.find(r => r._id === requestId)
        
        if (foundRequest) {
          setRequest(foundRequest)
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

  const getApprovalBadge = (approvalStatus) => {
    if (!approvalStatus) return <span className="badge bg-secondary">Unknown</span>
    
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

  if (loading) {
    return (
      <div>
        <button className="btn btn-outline-secondary mb-3" onClick={() => navigate('/user/my-requests')}>
          ← Back
        </button>
        <p className="text-muted">Loading request details...</p>
      </div>
    )
  }

  if (error || !request) {
    return (
      <div>
        <button className="btn btn-outline-secondary mb-3" onClick={() => navigate('/user/my-requests')}>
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
      <button className="btn btn-outline-secondary mb-3" onClick={() => navigate('/user/my-requests')}>
        ← Back to Requests
      </button>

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
                  <h6 className="fw-bold text-muted">HOD Approval Status</h6>
                  <p className="mb-0">
                    {getApprovalBadge(request.approvalStatus)}
                  </p>
                </div>
                <div className="col-md-6">
                  <h6 className="fw-bold text-muted">Work Status</h6>
                  <p className="mb-0">
                    {getStatusBadge(request.statusId)}
                  </p>
                </div>
              </div>

              {request.approvalStatus?.toLowerCase() === 'rejected' && request.remark && (
                <div className="alert alert-danger border-start border-4 border-danger mb-4">
                  <h6 className="fw-bold mb-2">
                    <i className="bi bi-x-circle me-2"></i>
                    Rejection Reason
                  </h6>
                  <p className="mb-0">{request.remark}</p>
                </div>
              )}

              <div className="row mb-4">
                <div className="col-md-6">
                  <h6 className="fw-bold text-muted">Priority</h6>
                  <p className="mb-0">
                    {getPriorityBadge(request.priorityLevel)}
                  </p>
                </div>
                <div className="col-md-6">
                  <h6 className="fw-bold text-muted">Last Updated</h6>
                  <p className="mb-0">
                    {new Date(request.statusDateTime || request.updatedAt).toLocaleString()}
                  </p>
                </div>
              </div>

              {request.remark && (
                <div className={`alert ${
                  request.approvalStatus?.toLowerCase() === 'rejected' 
                    ? 'alert-danger border-start border-4 border-danger' 
                    : 'alert-info border-start border-4 border-info'
                } mb-0`}>
                  <h6 className="fw-bold mb-2">
                    <i className={`bi ${
                      request.approvalStatus?.toLowerCase() === 'rejected' 
                        ? 'bi-x-circle me-2' 
                        : 'bi-info-circle me-2'
                    }`}></i>
                    {request.approvalStatus?.toLowerCase() === 'rejected' ? 'Rejection Reason' : 'Remarks from Team'}
                  </h6>
                  <p className="mb-0">{request.remark}</p>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="col-lg-4">
          <div className="card shadow-sm border-0 bg-light">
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
                  <span className="text-muted">HOD Approval:</span>
                  <br />
                  {getApprovalBadge(request.approvalStatus)}
                </li>
                <li className="mb-2">
                  <span className="text-muted">Work Status:</span>
                  <br />
                  {getStatusBadge(request.statusId)}
                </li>
                <li>
                  <span className="text-muted">Priority:</span>
                  <br />
                  {getPriorityBadge(request.priorityLevel)}
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default RequestDetails
