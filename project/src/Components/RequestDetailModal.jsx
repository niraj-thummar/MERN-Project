import { useState, useEffect } from 'react'

function RequestDetailModal({ isOpen, requestId, onClose }) {
  const [request, setRequest] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (isOpen && requestId) {
      fetchRequestDetails()
    }
  }, [isOpen, requestId])

  const fetchRequestDetails = async () => {
    try {
      setLoading(true)
      setError(null)
      const token = localStorage.getItem('token')

      const response = await fetch(`${import.meta.env.VITE_API_URL}/service-requests/${requestId}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })

      if (!response.ok) {
        throw new Error('Failed to fetch request details')
      }

      const data = await response.json()
      setRequest(data.data)
    } catch (err) {
      setError(err.message)
      console.error('Error fetching request:', err)
    } finally {
      setLoading(false)
    }
  }

  const getStatusIcon = (status) => {
    if (!status) return '•'
    const statusName = (status.name || status).toLowerCase()
    if (statusName.includes('open') || statusName.includes('pending')) return '⏳'
    if (statusName.includes('progress')) return '⚙️'
    if (statusName.includes('closed') || statusName.includes('completed')) return '✅'
    return '•'
  }

  const getPriorityColor = (priority) => {
    if (!priority) return 'secondary'
    const p = priority.toLowerCase()
    if (p === 'high') return 'danger'
    if (p === 'medium') return 'warning'
    if (p === 'low') return 'info'
    return 'secondary'
  }

  const getApprovalColor = (status) => {
    if (!status) return 'secondary'
    const s = status.toLowerCase()
    if (s === 'approved') return 'success'
    if (s === 'rejected') return 'danger'
    return 'warning'
  }

  if (!isOpen) return null

  return (
    <>
      {/* Modal Backdrop */}
      <div 
        className="position-fixed top-0 start-0 w-100 h-100" 
        style={{ backgroundColor: 'rgba(0, 0, 0, 0.6)', zIndex: 1000, backdropFilter: 'blur(3px)' }}
        onClick={onClose}
      ></div>

      {/* Modal Dialog */}
      <div 
        className="position-fixed top-50 start-50 translate-middle"
        style={{ zIndex: 1010, width: '90%', maxWidth: '800px' }}
      >
        <div className="modal-content rounded-4 shadow-lg border-0" style={{ overflow: 'hidden', backgroundColor: '#ffffff' }}>
          {/* Modal Header with Gradient */}
          <div 
            className="modal-header text-white border-0"
            style={{ 
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              padding: '1.5rem'
            }}
          >
            <div>
              <h4 className="modal-title fw-bold mb-1">📋 Service Request Details</h4>
              <small className="text-white-50">Complete information about the request</small>
            </div>
            <button 
              type="button" 
              className="btn-close btn-close-white" 
              onClick={onClose}
              style={{ filter: 'brightness(1.2)' }}
            ></button>
          </div>

          {/* Modal Body */}
          <div className="modal-body" style={{ maxHeight: '75vh', overflowY: 'auto', padding: '1.5rem', backgroundColor: '#ffffff' }}>
            {loading ? (
              <div className="text-center py-5">
                <div className="spinner-border text-primary" role="status">
                  <span className="visually-hidden">Loading...</span>
                </div>
                <p className="mt-3 text-muted">Loading request details...</p>
              </div>
            ) : error ? (
              <div className="alert alert-danger alert-dismissible fade show d-flex align-items-center" role="alert">
                <span style={{ fontSize: '1.5rem' }} className="me-2">⚠️</span>
                <div>
                  <strong>Error!</strong>
                  <p className="mb-0">{error}</p>
                </div>
                <button type="button" className="btn-close" onClick={() => setError(null)}></button>
              </div>
            ) : request ? (
              <>
                {/* Request ID & Title */}
                <div className="card border-0 shadow-sm mb-3" style={{ background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)' }}>
                  <div className="card-body">
                    <div className="row align-items-center">
                      <div className="col-md-8">
                        <small className="text-muted d-block mb-2">Request ID</small>
                        <h3 className="mb-2" style={{ color: '#667eea' }} className="fw-bold">
                          {request.serviceRequestNo || '#' + String(requestId).padStart(4, '0')}
                        </h3>
                        <h5 className="mb-0" style={{ color: '#333' }}>
                          {request.title}
                        </h5>
                      </div>
                      <div className="col-md-4 text-end">
                        <span className={`badge bg-${getPriorityColor(request.priorityLevel || request.priority)} p-2`} style={{ fontSize: '0.85rem' }}>
                          <strong>Priority: {request.priorityLevel || request.priority}</strong>
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Status Badges */}
                <div className="row g-2 mb-4">
                  <div className="col-md-6">
                    <div className="card border-0 h-100" style={{ background: '#f0f4ff', borderLeft: '4px solid #667eea' }}>
                      <div className="card-body p-3">
                        <small className="text-muted d-block mb-2">📊 Current Status</small>
                        <span className="badge bg-info text-white p-2" style={{ fontSize: '0.9rem' }}>
                          {getStatusIcon(request.statusId)} {request.statusId?.name || 'Unassigned'}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="col-md-6">
                    <div className="card border-0 h-100" style={{ background: '#fff5f0', borderLeft: `4px solid #${getApprovalColor(request.approvalStatus) === 'success' ? '28a745' : getApprovalColor(request.approvalStatus) === 'danger' ? 'dc3545' : 'ffc107'}` }}>
                      <div className="card-body p-3">
                        <small className="text-muted d-block mb-2">✔️ Approval Status</small>
                        <span className={`badge bg-${getApprovalColor(request.approvalStatus)} p-2`} style={{ fontSize: '0.9rem' }}>
                          {request.approvalStatus || 'Pending'}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Description */}
                <div className="card border-0 mb-4 shadow-sm">
                  <div className="card-header bg-white border-bottom" style={{ borderBottom: '2px solid #667eea !important' }}>
                    <h6 className="mb-0 fw-bold">📝 Description</h6>
                  </div>
                  <div className="card-body">
                    <p className="mb-0 text-dark">{request.description}</p>
                  </div>
                </div>

                {/* Request Details Grid */}
                <div className="row g-3 mb-4">
                  <div className="col-md-6">
                    <div className="card border-0 shadow-sm h-100">
                      <div className="card-body">
                        <div className="mb-3 pb-3 border-bottom">
                          <small className="text-muted d-block mb-2">👤 Requestor Name</small>
                          <p className="fw-bold mb-0" style={{ color: '#333', fontSize: '1rem' }}>
                            {request.requestorId?.name || request.userId?.name || 'Unknown'}
                          </p>
                        </div>
                        {request.requestorId?.email && (
                          <div className="mb-3 pb-3 border-bottom">
                            <small className="text-muted d-block mb-2">📧 Email</small>
                            <p className="mb-0" style={{ fontSize: '0.9rem' }}>
                              {request.requestorId.email}
                            </p>
                          </div>
                        )}
                        <div>
                          <small className="text-muted d-block mb-2">🏢 Department</small>
                          <p className="fw-bold mb-0" style={{ color: '#333', fontSize: '0.95rem' }}>
                            {request.serviceDeptId?.name || 'N/A'}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="col-md-6">
                    <div className="card border-0 shadow-sm h-100">
                      <div className="card-body">
                        <div className="mb-3 pb-3 border-bottom">
                          <small className="text-muted d-block mb-2">📅 Created Date</small>
                          <p className="fw-bold mb-0" style={{ color: '#333', fontSize: '0.95rem' }}>
                            {request.createdAt 
                              ? new Date(request.createdAt).toLocaleDateString('en-US', {
                                  year: 'numeric',
                                  month: 'short',
                                  day: 'numeric'
                                })
                              : 'N/A'
                            }
                          </p>
                        </div>
                        <div className="mb-3 pb-3 border-bottom">
                          <small className="text-muted d-block mb-2">⏰ Assigned Date</small>
                          <p className="fw-bold mb-0" style={{ color: '#333', fontSize: '0.95rem' }}>
                            {request.assignedDateTime 
                              ? new Date(request.assignedDateTime).toLocaleDateString('en-US', {
                                  year: 'numeric',
                                  month: 'short',
                                  day: 'numeric'
                                })
                              : 'Not Assigned'
                            }
                          </p>
                        </div>
                        <div>
                          <small className="text-muted d-block mb-2">🏷️ Request Type</small>
                          <p className="fw-bold mb-0" style={{ color: '#333', fontSize: '0.95rem' }}>
                            {request.serviceRequestTypeId?.name || 'N/A'}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Approval Remark */}
                {request.approvalRemark && (
                  <div className="card border-0 mb-4 shadow-sm" style={{ borderLeft: '4px solid #764ba2' }}>
                    <div className="card-header bg-white border-bottom">
                      <h6 className="mb-0 fw-bold">💬 Approval Remark</h6>
                    </div>
                    <div className="card-body">
                      <p className="mb-0" style={{ fontSize: '0.95rem', color: '#555' }}>
                        {request.approvalRemark}
                      </p>
                    </div>
                  </div>
                )}

                {/* Additional Info */}
                <div className="alert alert-light border-1" role="alert" style={{ background: '#f8f9fa', borderLeft: '4px solid #667eea' }}>
                  <small className="text-muted">
                    <strong>🔐 Additional Info:</strong><br/>
                    Request ID: <code>{request._id || 'N/A'}</code><br/>
                    Status ID: <code>{request.statusId?._id || 'N/A'}</code>
                  </small>
                </div>
              </>
            ) : (
              <div className="alert alert-warning d-flex align-items-center" role="alert">
                <span style={{ fontSize: '1.5rem' }} className="me-2">⚠️</span>
                <span>No request details available</span>
              </div>
            )}
          </div>

          {/* Modal Footer */}
          <div className="modal-footer border-top" style={{ backgroundColor: '#ffffff', padding: '1rem 1.5rem' }}>
            <button 
              type="button" 
              className="btn btn-outline-secondary" 
              onClick={onClose}
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </>
  )
}

export default RequestDetailModal
