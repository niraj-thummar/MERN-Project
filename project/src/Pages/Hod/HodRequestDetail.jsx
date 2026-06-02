import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { serviceRequestAPI } from '../../utils/api'

function HodRequestDetail() {
  const { requestId } = useParams()
  const navigate = useNavigate()
  const [request, setRequest] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [actionType, setActionType] = useState('')
  const [remark, setRemark] = useState('')
  const [showModal, setShowModal] = useState(false)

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

  const handleApprove = async () => {
    if (!remark.trim()) {
      alert('Please add a remark before approving')
      return
    }

    try {
      const response = await serviceRequestAPI.update(requestId, {
        approval: 'approved',
        approvalRemark: remark
      })
      
      if (response.success) {
        alert('Request approved successfully!')
        setShowModal(false)
        navigate('/hod/dashboard')
      } else {
        alert('Failed to approve request: ' + (response.message || 'Unknown error'))
      }
    } catch (err) {
      alert('Error approving request')
      console.error('Error:', err)
    }
  }

  const handleReject = async () => {
    if (!remark.trim()) {
      alert('Please add a remark before rejecting')
      return
    }

    try {
      const response = await serviceRequestAPI.update(requestId, {
        approval: 'rejected',
        approvalRemark: remark
      })
      
      if (response.success) {
        alert('Request rejected successfully!')
        setShowModal(false)
        navigate('/hod/dashboard')
      } else {
        alert('Failed to reject request: ' + (response.message || 'Unknown error'))
      }
    } catch (err) {
      alert('Error rejecting request')
      console.error('Error:', err)
    }
  }

  const closeModal = () => {
    setShowModal(false)
    setActionType('')
    setRemark('')
  }

  if (loading) {
    return (
      <div className="container mt-4">
        <button 
          className="btn btn-outline-secondary mb-3" 
          onClick={() => navigate('/hod/dashboard')}
        >
          ← Back to Dashboard
        </button>
        <div className="text-center">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="text-muted mt-3">Loading request details...</p>
        </div>
      </div>
    )
  }

  if (error || !request) {
    return (
      <div className="container mt-4">
        <button 
          className="btn btn-outline-secondary mb-3" 
          onClick={() => navigate('/hod/dashboard')}
        >
          ← Back to Dashboard
        </button>
        <div className="alert alert-danger">
          {error || 'Request not found'}
        </div>
      </div>
    )
  }

  return (
    <div className="container mt-4">
      {/* Back Button */}
      <button 
        className="btn btn-outline-secondary mb-3" 
        onClick={() => navigate('/hod/dashboard')}
      >
        ← Back to Dashboard
      </button>

      {/* Header */}
      <div className="row mb-4">
        <div className="col-lg-8">
          <h2 className="fw-bold mb-1">{request.title}</h2>
          <p className="text-muted">Request ID: <strong>#{String(request._id).slice(-6).toUpperCase()}</strong></p>
        </div>
        <div className="col-lg-4 text-lg-end">
          <p className="mb-1">
            <strong>Status:</strong><br/>
            {getStatusBadge(request.statusId)}
          </p>
        </div>
      </div>

      {/* Approval Status Alert */}
      {request.approvalStatus && request.approvalStatus !== 'Pending' && (
        <div className={`alert alert-${request.approvalStatus === 'Approved' ? 'success' : 'danger'} mb-4 border-2`}>
          <div className="row align-items-center">
            <div className="col">
              <h5 className="mb-1">
                {request.approvalStatus === 'Approved' ? '✅ Request Approved' : '❌ Request Rejected'}
              </h5>
              <p className="mb-1">
                <strong>Approved by:</strong> {request.approvedByUserId?.name || 'System'}
              </p>
              <p className="mb-0">
                <strong>Date:</strong> {new Date(request.approvalDateTime).toLocaleString('en-US', {
                  year: 'numeric',
                  month: 'short',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit'
                })}
              </p>
              {request.approvalRemark && (
                <div className="mt-2 pt-2 border-top">
                  <strong>Remark:</strong>
                  <p className="mb-0 mt-1">{request.approvalRemark}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="row">
        <div className="col-lg-8">
          {/* Request Details Card */}
          <div className="card shadow-sm border-light mb-4">
            <div className="card-header bg-light fw-bold border-bottom">
              Request Information
            </div>
            <div className="card-body">
              <div className="row mb-3">
                <div className="col-md-6">
                  <p className="text-muted small mb-1">Description</p>
                  <p className="mb-3">{request.description}</p>
                </div>
                <div className="col-md-6">
                  <p className="text-muted small mb-1">Priority</p>
                  <p className="mb-3">
                    {request.priority ? getPriorityBadge(request.priority) : 'N/A'}
                  </p>
                </div>
              </div>

              <div className="row mb-3">
                <div className="col-md-6">
                  <p className="text-muted small mb-1">Service Type</p>
                  <p className="mb-3">
                    {request.serviceTypeId?.name || 'N/A'}
                  </p>
                </div>
                <div className="col-md-6">
                  <p className="text-muted small mb-1">Department</p>
                  <p className="mb-3">
                    {request.serviceDeptId?.name || 'N/A'}
                  </p>
                </div>
              </div>

              <div className="row">
                <div className="col-md-6">
                  <p className="text-muted small mb-1">Requested By</p>
                  <p>
                    <strong>{(request.requestorId?.name || request.userId?.name) || 'N/A'}</strong><br/>
                    <small className="text-muted">{(request.requestorId?.email || request.userId?.email) || 'N/A'}</small>
                  </p>
                </div>
                <div className="col-md-6">
                  <p className="text-muted small mb-1">Created Date</p>
                  <p>
                    {new Date(request.createdAt).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Attachments (if any) */}
          {request.attachments && request.attachments.length > 0 && (
            <div className="card shadow-sm border-light mb-4">
              <div className="card-header bg-light fw-bold border-bottom">
                Attachments
              </div>
              <div className="card-body">
                <ul className="list-group">
                  {request.attachments.map((attachment, index) => (
                    <li key={index} className="list-group-item d-flex justify-content-between align-items-center">
                      <span>📎 {attachment.originalName || attachment}</span>
                      <a href={attachment.url} target="_blank" rel="noopener noreferrer" className="btn btn-sm btn-outline-primary">
                        Download
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="col-lg-4">
          {/* Action Card */}
          <div className="card shadow-sm border-light sticky-top" style={{top: '20px'}}>
            <div className="card-header bg-info text-white fw-bold">
              Review Actions
            </div>
            <div className="card-body">
              {request.approvalStatus && request.approvalStatus !== 'Pending' ? (
                <div className="text-center py-3">
                  <div className="mb-2">
                    {request.approvalStatus === 'Approved' ? (
                      <>
                        <div style={{fontSize: '2.5rem'}}>✅</div>
                        <h6 className="mt-2 text-success">Already Approved</h6>
                        <small className="text-muted">
                          This request has already been reviewed and approved
                        </small>
                      </>
                    ) : (
                      <>
                        <div style={{fontSize: '2.5rem'}}>❌</div>
                        <h6 className="mt-2 text-danger">Already Rejected</h6>
                        <small className="text-muted">
                          This request has already been reviewed and rejected
                        </small>
                      </>
                    )}
                  </div>
                </div>
              ) : (
                <>
                  <p className="text-muted small mb-3">
                    As HOD, you can approve or reject this request. Please add remarks before taking action.
                  </p>
                  
                  <button 
                    className="btn btn-success w-100 mb-2"
                    onClick={() => {
                      setActionType('approve')
                      setShowModal(true)
                    }}
                  >
                    ✅ Approve Request
                  </button>
                  
                  <button 
                    className="btn btn-danger w-100"
                    onClick={() => {
                      setActionType('reject')
                      setShowModal(true)
                    }}
                  >
                    ❌ Reject Request
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Action Modal */}
      {showModal && (
        <div 
          className="modal d-block"
          style={{backgroundColor: 'rgba(0,0,0,0.5)'}}
          onClick={closeModal}
        >
          <div className="modal-dialog modal-dialog-centered" onClick={(e) => e.stopPropagation()}>
            <div className="modal-content">
              <div className="modal-header bg-info text-white">
                <h5 className="modal-title">
                  {actionType === 'approve' ? '✅ Approve Request' : '❌ Reject Request'}
                </h5>
                <button 
                  type="button" 
                  className="btn-close btn-close-white"
                  onClick={closeModal}
                ></button>
              </div>
              <div className="modal-body">
                <div className="mb-3">
                  <label className="form-label fw-600">Add Remark</label>
                  <textarea 
                    className="form-control"
                    rows="4"
                    placeholder="Please explain your decision..."
                    value={remark}
                    onChange={(e) => setRemark(e.target.value)}
                    style={{
                      borderRadius: '8px',
                      border: '1px solid #dee2e6',
                      padding: '12px'
                    }}
                  ></textarea>
                  <small className="text-muted">Character count: {remark.length}</small>
                </div>
              </div>
              <div className="modal-footer">
                <button 
                  type="button" 
                  className="btn btn-secondary"
                  onClick={closeModal}
                >
                  Cancel
                </button>
                <button 
                  type="button" 
                  className={`btn ${actionType === 'approve' ? 'btn-success' : 'btn-danger'}`}
                  onClick={actionType === 'approve' ? handleApprove : handleReject}
                >
                  {actionType === 'approve' ? '✅ Approve' : '❌ Reject'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default HodRequestDetail
