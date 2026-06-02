import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { serviceRequestAPI } from '../../utils/api'

function ApprovedRequests() {
  const navigate = useNavigate()
  const [requests, setRequests] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selectedRequest, setSelectedRequest] = useState(null)

  useEffect(() => {
    loadApprovedRequests()
  }, [])

  const loadApprovedRequests = async () => {
    try {
      setLoading(true)
      const response = await serviceRequestAPI.getAll()

      if (response.success && response.data) {
        // Filter only approved requests
        const approved = response.data.filter(r => r.approvalStatus === 'Approved')
        setRequests(approved)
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

  if (loading) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
        <p className="text-muted mt-3">Loading approved requests...</p>
      </div>
    )
  }

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="fw-bold">✅ Approved Requests</h2>
        <button 
          className="btn btn-outline-primary"
          onClick={loadApprovedRequests}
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
        <div className="card-header bg-success text-white fw-bold">
          ✅ Approved Service Requests ({requests.length})
        </div>
        <div className="card-body">
          {requests.length === 0 ? (
            <div className="text-center text-muted py-4">
              <p>No approved requests found</p>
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
                    <th>Approved Date</th>
                    <th>Approved By</th>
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
                        <small className="text-muted">
                          {new Date(request.approvalDateTime).toLocaleDateString()}
                        </small>
                      </td>
                      <td>
                        <small>{request.approvedByUserId?.name || 'System'}</small>
                      </td>
                      <td>
                        <button
                          className="btn btn-sm btn-outline-primary"
                          onClick={() => navigate(`/hod/request/${request._id}`)}
                        >
                          👁️ View Details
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

      {/* VIEW DETAILS MODAL */}
      {selectedRequest && (
        <div 
          className="modal d-block"
          style={{backgroundColor: 'rgba(0,0,0,0.5)'}}
          onClick={() => setSelectedRequest(null)}
        >
          <div className="modal-dialog modal-lg modal-dialog-centered" onClick={(e) => e.stopPropagation()}>
            <div className="modal-content">
              <div className="modal-header bg-success text-white">
                <h5 className="modal-title">Request Details</h5>
                <button
                  type="button"
                  className="btn-close btn-close-white"
                  onClick={() => setSelectedRequest(null)}
                ></button>
              </div>

              <div className="modal-body">
                <p><strong>Request ID:</strong> #{String(selectedRequest._id).slice(-6).toUpperCase()}</p>
                <p><strong>Title:</strong> {selectedRequest.title}</p>
                <p><strong>Description:</strong> {selectedRequest.description}</p>
                <p><strong>Requestor:</strong> {(selectedRequest.requestorId?.name || selectedRequest.userId?.name) || 'N/A'}</p>
                <p><strong>Department:</strong> {selectedRequest.serviceDeptId?.name || 'N/A'}</p>
                <p><strong>Approved Date:</strong> {new Date(selectedRequest.approvalDateTime).toLocaleString()}</p>
                <p><strong>Approved By:</strong> {selectedRequest.approvedByUserId?.name || 'System'}</p>
                {selectedRequest.approvalRemark && (
                  <p><strong>Remark:</strong> {selectedRequest.approvalRemark}</p>
                )}
              </div>

              <div className="modal-footer">
                <button
                  className="btn btn-secondary"
                  onClick={() => setSelectedRequest(null)}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

export default ApprovedRequests
