import { useState, useEffect } from 'react'
import { useAuth } from '../Context/AuthContext'
import { serviceRequestAPI } from '../utils/api'

function RequestorDashboard() {
  const { user } = useAuth()
  const [requests, setRequests] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [showRejectModal, setShowRejectModal] = useState(false)
  const [selectedRejection, setSelectedRejection] = useState(null)
  const [refreshing, setRefreshing] = useState(false)
  const [refreshCount, setRefreshCount] = useState(0)

  const fetchRequests = async () => {
    if (!user?.id) {
      setError('User not authenticated')
      setLoading(false)
      return
    }

    try {
      setRefreshing(true)
      setError(null)
      
      // Fetch current user's requests
      const response = await serviceRequestAPI.getMyRequests()
      
      console.log('=== MyRequests Response ===')
      console.log('Full response:', response)
      
      if (response.success) {
        const requestsData = response.data || []
        console.log('Number of requests:', requestsData.length)
        
        // Log first request details
        if (requestsData.length > 0) {
          console.log('First request:', requestsData[0])
          console.log('Approval Status:', requestsData[0].approvalStatus)
          console.log('Priority Level:', requestsData[0].priorityLevel)
          console.log('All fields:', Object.keys(requestsData[0]))
        }
        
        setRequests(requestsData)
      } else if (Array.isArray(response)) {
        // Sometimes API returns array directly
        console.log('Response is array:', response.length)
        setRequests(response)
      } else {
        console.error('Unexpected response format:', response)
        setError(response.message || 'Failed to fetch requests')
      }
    } catch (err) {
      console.error('Fetch error:', err)
      setError(err.message || 'Error fetching requests')
    } finally {
      setRefreshing(false)
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchRequests()
  }, [user?.id])

  // Auto-refresh every 5 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      if (user?.id) {
        fetchRequests()
      }
    }, 5000)

    return () => clearInterval(interval)
  }, [user?.id])

  return (
    <>
      <h3 className="mb-3">Requestor Dashboard</h3>

      {error && (
        <div className="alert alert-danger alert-dismissible fade show" role="alert">
          {error}
          <button type="button" className="btn-close" onClick={() => setError(null)}></button>
        </div>
      )}

      {loading ? (
        <div className="text-center py-4">
          <div className="spinner-border" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="mt-2">Loading requests...</p>
        </div>
      ) : (
        <>
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h4>My Service Requests</h4>
            <button 
              className="btn btn-outline-primary"
              onClick={fetchRequests}
              disabled={refreshing}
            >
              {refreshing ? (
                <>
                  <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                  Refreshing...
                </>
              ) : (
                <>🔄 Refresh</>
              )}
            </button>
          </div>

          <div className="row mb-4">
            <div className="col-md-3">
              <div className="card shadow-sm text-center">
                <div className="card-body">
                  <h6>Total Requests</h6>
                  <h3>{requests.length}</h3>
                </div>
              </div>
            </div>
            <div className="col-md-3">
              <div className="card shadow-sm text-center">
                <div className="card-body">
                  <h6>✅ Approved</h6>
                  <h3 className="text-success">{requests.filter(r => r.approvalStatus === 'Approved').length}</h3>
                </div>
              </div>
            </div>
            <div className="col-md-3">
              <div className="card shadow-sm text-center">
                <div className="card-body">
                  <h6>❌ Rejected</h6>
                  <h3 className="text-danger">{requests.filter(r => r.approvalStatus === 'Rejected').length}</h3>
                </div>
              </div>
            </div>
            <div className="col-md-3">
              <div className="card shadow-sm text-center">
                <div className="card-body">
                  <h6>⏳ Pending</h6>
                  <h3 className="text-warning">{requests.filter(r => r.approvalStatus === 'Pending').length}</h3>
                </div>
              </div>
            </div>
          </div>

          {requests.length === 0 ? (
            <div className="alert alert-info">
              No requests found. <a href="/add-request">Create a new request</a>
            </div>
          ) : (
            <table className="table table-bordered table-hover">
              <thead className="table-dark">
                <tr>
                  <th>Request ID</th>
                  <th>Title</th>
                  <th>Description</th>
                  <th>Priority</th>
                  <th>Approval Status</th>
                  <th>Created Date</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {requests.map((req) => (
                  <tr key={req._id || req.id}>
                    <td>
                      <strong>{req.serviceRequestNo || req._id?.slice(-6)}</strong>
                    </td>
                    <td>{req.title}</td>
                    <td>{req.description?.substring(0, 40)}...</td>
                    <td>
                      {req.priorityLevel === 'High' ? (
                        <span className="badge bg-danger">High</span>
                      ) : req.priorityLevel === 'Medium' ? (
                        <span className="badge bg-warning text-dark">Medium</span>
                      ) : (
                        <span className="badge bg-info">Low</span>
                      )}
                    </td>
                    <td>
                      {req.approvalStatus === 'Approved' && (
                        <span className="badge bg-success">✅ Approved</span>
                      )}
                      {req.approvalStatus === 'Rejected' && (
                        <span className="badge bg-danger">❌ Rejected</span>
                      )}
                      {req.approvalStatus === 'Pending' && (
                        <span className="badge bg-warning text-dark">⏳ Pending</span>
                      )}
                    </td>
                    <td>{new Date(req.createdAt).toLocaleDateString()}</td>
                    <td>
                      {req.approvalStatus === 'Rejected' && (
                        <button 
                          className="btn btn-sm btn-outline-danger"
                          onClick={() => {
                            setSelectedRejection(req)
                            setShowRejectModal(true)
                          }}
                        >
                          📋 View Reason
                        </button>
                      )}
                      {req.approvalStatus === 'Approved' && (
                        <span className="text-success fw-bold">✅ Approved</span>
                      )}
                      {req.approvalStatus === 'Pending' && (
                        <span className="text-warning">⏳ Awaiting Review</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </>
      )}

      {/* Rejection Reason Modal */}
      {showRejectModal && selectedRejection && (
        <div className="modal d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-lg">
            <div className="modal-content">
              <div className="modal-header bg-danger text-white">
                <h5 className="modal-title">❌ Request Rejection Details</h5>
                <button type="button" className="btn-close btn-close-white" onClick={() => setShowRejectModal(false)}></button>
              </div>
              <div className="modal-body">
                <div className="card mb-3">
                  <div className="card-body">
                    <h6 className="card-title">Request Information</h6>
                    <p className="mb-2"><strong>Request ID:</strong> {selectedRejection.serviceRequestNo}</p>
                    <p className="mb-2"><strong>Title:</strong> {selectedRejection.title}</p>
                    <p className="mb-2"><strong>Description:</strong> {selectedRejection.description}</p>
                    <p className="mb-0"><strong>Created Date:</strong> {new Date(selectedRejection.createdAt).toLocaleString()}</p>
                  </div>
                </div>

                <div className="card border-danger">
                  <div className="card-header bg-danger text-white">
                    <h6 className="mb-0">Rejection Reason</h6>
                  </div>
                  <div className="card-body">
                    <p className="text-danger fw-bold mb-3">Status: ❌ REJECTED</p>
                    <div className="alert alert-light border border-danger">
                      <p className="mb-0">{selectedRejection.approvalRemark || 'No reason provided'}</p>
                    </div>
                    {selectedRejection.approvalDateTime && (
                      <div className="mt-3 text-muted">
                        <small>
                          <strong>Rejected On:</strong> {new Date(selectedRejection.approvalDateTime).toLocaleString()}
                          <br />
                          <strong>Rejected By:</strong> {selectedRejection.approvedByUserId?.name || 'Admin'}
                        </small>
                      </div>
                    )}
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowRejectModal(false)}>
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

export default RequestorDashboard
