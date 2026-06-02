import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { serviceRequestAPI } from '../../utils/api'

function PendingRequests() {
  const navigate = useNavigate()
  const [requests, setRequests] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selectedRequest, setSelectedRequest] = useState(null)
  const [actionType, setActionType] = useState('')
  const [remark, setRemark] = useState('')
  const [isProcessing, setIsProcessing] = useState(false)

  useEffect(() => {
    loadPendingRequests()
  }, [])

  const loadPendingRequests = async () => {
    try {
      setLoading(true)
      const response = await serviceRequestAPI.getAll()

      if (response.success && response.data) {
        // Filter only pending requests
        const pending = response.data.filter(r => r.approvalStatus === 'Pending')
        setRequests(pending)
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

  const closeModal = () => {
    setSelectedRequest(null)
    setActionType('')
    setRemark('')
    setIsProcessing(false)
  }

  const handleApprove = async () => {
    if (!remark.trim()) {
      alert('Please add a remark before approving')
      return
    }

    try {
      setIsProcessing(true)
      const response = await serviceRequestAPI.update(selectedRequest._id, {
        approval: 'approved',
        approvalRemark: remark
      })

      if (response.success) {
        alert('Request approved successfully!')
        setRequests(prev => prev.filter(r => r._id !== selectedRequest._id))
        closeModal()
      } else {
        alert('Failed to approve request: ' + (response.message || 'Unknown error'))
      }
    } catch (err) {
      alert('Error approving request')
      console.error('Error:', err)
    } finally {
      setIsProcessing(false)
    }
  }

  const handleReject = async () => {
    if (!remark.trim()) {
      alert('Please add a remark before rejecting')
      return
    }

    try {
      setIsProcessing(true)
      const response = await serviceRequestAPI.update(selectedRequest._id, {
        approval: 'rejected',
        approvalRemark: remark
      })

      if (response.success) {
        alert('Request rejected successfully!')
        setRequests(prev => prev.filter(r => r._id !== selectedRequest._id))
        closeModal()
      } else {
        alert('Failed to reject request: ' + (response.message || 'Unknown error'))
      }
    } catch (err) {
      alert('Error rejecting request')
      console.error('Error:', err)
    } finally {
      setIsProcessing(false)
    }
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
        <p className="text-muted mt-3">Loading pending requests...</p>
      </div>
    )
  }

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="fw-bold">Pending Requests for Approval</h2>
        <button 
          className="btn btn-outline-primary"
          onClick={loadPendingRequests}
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

      <div className="card shadow-sm border-0">
        <div className="card-header bg-warning text-dark fw-bold">
          ⏳ Requests Awaiting Your Approval
        </div>
        <div className="card-body">
          {requests.length === 0 ? (
            <div className="text-center text-muted py-4">
              <p>No pending requests found</p>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover">
                <thead className="table-light">
                  <tr>
                    <th>Request ID</th>
                    <th>Title</th>
                    <th>Requestor</th>
                    <th>Department</th>
                    <th>Priority</th>
                    <th>Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {requests.map(request => (
                    <tr key={request._id}>
                      <td><small className="text-muted">#{String(request._id).slice(-6).toUpperCase()}</small></td>
                      <td className="fw-500">{request.title}</td>
                      <td>{(request.requestorId?.name || request.userId?.name) || 'N/A'}</td>
                      <td>{request.serviceDeptId?.name || 'N/A'}</td>
                      <td>
                        {request.priority ? getPriorityBadge(request.priority) : 'N/A'}
                      </td>
                      <td>
                        <small className="text-muted">
                          {new Date(request.createdAt).toLocaleDateString()}
                        </small>
                      </td>
                      <td>
                        <button
                          className="btn btn-sm btn-outline-primary me-1"
                          onClick={() => navigate(`/hod/request/${request._id}`)}
                          title="View full request details"
                        >
                          👁️ View
                        </button>
                        <button
                          className="btn btn-sm btn-success me-1"
                          onClick={() => {
                            setSelectedRequest(request)
                            setActionType('approve')
                          }}
                        >
                          ✅ Approve
                        </button>
                        <button
                          className="btn btn-sm btn-danger"
                          onClick={() => {
                            setSelectedRequest(request)
                            setActionType('reject')
                          }}
                        >
                          ❌ Reject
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

      {/* MODAL FOR APPROVAL/REJECTION */}
      {selectedRequest && (actionType === 'approve' || actionType === 'reject') && (
        <div 
          className="modal d-block"
          style={{backgroundColor: 'rgba(0,0,0,0.5)'}}
          onClick={closeModal}
        >
          <div className="modal-dialog modal-dialog-centered" onClick={(e) => e.stopPropagation()}>
            <div className="modal-content">
              <div className={`modal-header ${actionType === 'approve' ? 'bg-success' : 'bg-danger'} text-white`}>
                <h5 className="modal-title">
                  {actionType === 'approve' ? '✅ Approve Request' : '❌ Reject Request'}
                </h5>
                <button 
                  type="button" 
                  className="btn-close btn-close-white"
                  onClick={closeModal}
                  disabled={isProcessing}
                ></button>
              </div>

              <div className="modal-body">
                <div className="mb-3">
                  <p><strong>Request ID:</strong> #{String(selectedRequest._id).slice(-6).toUpperCase()}</p>
                  <p><strong>Title:</strong> {selectedRequest.title}</p>
                  <p><strong>Description:</strong> {selectedRequest.description}</p>
                  <p><strong>Requestor:</strong> {(selectedRequest.requestorId?.name || selectedRequest.userId?.name) || 'N/A'}</p>
                  <p><strong>Department:</strong> {selectedRequest.serviceDeptId?.name || 'N/A'}</p>
                  <p><strong>Priority:</strong> {selectedRequest.priority || 'N/A'}</p>
                </div>

                <div>
                  <label className="form-label fw-bold">Add Remark *</label>
                  <textarea
                    className="form-control"
                    rows="4"
                    placeholder="Please explain your decision..."
                    value={remark}
                    onChange={(e) => setRemark(e.target.value)}
                    disabled={isProcessing}
                  ></textarea>
                  <small className="text-muted">Character count: {remark.length}</small>
                </div>
              </div>

              <div className="modal-footer">
                <button 
                  className="btn btn-secondary"
                  onClick={closeModal}
                  disabled={isProcessing}
                >
                  Cancel
                </button>

                {actionType === 'approve' && (
                  <button 
                    className="btn btn-success"
                    onClick={handleApprove}
                    disabled={isProcessing || !remark.trim()}
                  >
                    {isProcessing ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                        Processing...
                      </>
                    ) : (
                      '✅ Approve'
                    )}
                  </button>
                )}

                {actionType === 'reject' && (
                  <button 
                    className="btn btn-danger"
                    onClick={handleReject}
                    disabled={isProcessing || !remark.trim()}
                  >
                    {isProcessing ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                        Processing...
                      </>
                    ) : (
                      '❌ Reject'
                    )}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

export default PendingRequests
