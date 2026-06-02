import { useState, useEffect } from 'react'

function UpdateRequestModal({ isOpen, requestId, onClose, onUpdateSuccess }) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(false)
  const [statuses, setStatuses] = useState([])
  
  const [formData, setFormData] = useState({
    statusId: '',
    remark: ''
  })

  // Fetch available statuses
  useEffect(() => {
    if (isOpen) {
      fetchStatuses()
    }
  }, [isOpen])

  const fetchStatuses = async () => {
    try {
      const token = localStorage.getItem('token')
      const response = await fetch(`${import.meta.env.VITE_API_URL}/status`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })
      const data = await response.json()
      
      if (data.success && data.data) {
        setStatuses(data.data)
      } else if (Array.isArray(data)) {
        setStatuses(data)
      }
    } catch (err) {
      console.error('Error fetching statuses:', err)
    }
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleSubmit = async (e) => {
    if (e) e.preventDefault()
    
    if (!formData.statusId) {
      setError('Please select a status')
      return
    }

    try {
      setLoading(true)
      setError(null)
      setSuccess(false)
      const token = localStorage.getItem('token')

      console.log('Updating request with data:', {
        requestId,
        statusId: formData.statusId,
        remark: formData.remark
      })

      const response = await fetch(`${import.meta.env.VITE_API_URL}/service-requests/${requestId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          statusId: formData.statusId,
          remark: formData.remark,
          statusDateTime: new Date().toISOString()
        })
      })

      const responseData = await response.json()
      console.log('Update response:', responseData)

      if (!response.ok) {
        throw new Error(responseData.message || 'Failed to update request')
      }

      setSuccess(true)
      console.log('Request updated successfully')
      
      setTimeout(() => {
        if (onUpdateSuccess) {
          onUpdateSuccess()
        }
        handleClose()
      }, 1500)
    } catch (err) {
      console.error('Error updating request:', err)
      setError(err.message || 'An error occurred while updating the request')
    } finally {
      setLoading(false)
    }
  }

  const handleClose = () => {
    setFormData({ statusId: '', remark: '' })
    setError(null)
    setSuccess(false)
    onClose()
  }

  if (!isOpen) return null

  return (
    <>
      {/* Modal Backdrop */}
      <div 
        className="position-fixed top-0 start-0 w-100 h-100" 
        style={{ backgroundColor: 'rgba(0, 0, 0, 0.6)', zIndex: 1000, backdropFilter: 'blur(3px)' }}
        onClick={handleClose}
      ></div>

      {/* Modal Dialog */}
      <div 
        className="position-fixed top-50 start-50 translate-middle"
        style={{ zIndex: 1010, width: '90%', maxWidth: '650px' }}
      >
        <div className="modal-content rounded-4 shadow-lg border-0" style={{ overflow: 'hidden', backgroundColor: '#ffffff' }}>
          {/* Modal Header with Gradient */}
          <div 
            className="modal-header text-white border-0"
            style={{ 
              background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
              padding: '1.5rem'
            }}
          >
            <div>
              <h4 className="modal-title fw-bold mb-1">🔄 Update Request Status</h4>
              <small className="text-white-50">Update the status and add work progress notes</small>
            </div>
            <button 
              type="button" 
              className="btn-close btn-close-white" 
              onClick={handleClose}
              style={{ filter: 'brightness(1.2)' }}
            ></button>
          </div>

          {/* Modal Body */}
          <div className="modal-body" style={{ padding: '2rem', backgroundColor: '#ffffff' }}>
            {success ? (
              <div className="alert alert-success d-flex align-items-center" role="alert" style={{ background: '#d1fae5', border: '1px solid #6ee7b7' }}>
                <span style={{ fontSize: '2rem' }} className="me-3">✅</span>
                <div>
                  <h5 className="alert-heading mb-1" style={{ color: '#065f46' }}>Great!</h5>
                  <p className="mb-0" style={{ color: '#047857' }}>Request status updated successfully.</p>
                </div>
              </div>
            ) : (
              <>
                {error && (
                  <div className="alert alert-danger alert-dismissible fade show d-flex align-items-center" role="alert" style={{ background: '#fee2e2', border: '1px solid #fca5a5' }}>
                    <span style={{ fontSize: '1.5rem' }} className="me-2">⚠️</span>
                    <div>
                      <strong style={{ color: '#991b1b' }}>Error!</strong>
                      <p className="mb-0" style={{ color: '#7f1d1d' }}>{error}</p>
                    </div>
                    <button type="button" className="btn-close" onClick={() => setError(null)}></button>
                  </div>
                )}

                <form onSubmit={handleSubmit}>
                  {/* Status Selection Card */}
                  <div className="mb-4">
                    <label htmlFor="statusId" className="form-label fw-bold mb-2" style={{ color: '#1f2937', fontSize: '0.95rem' }}>
                      📊 Select New Status <span className="text-danger">*</span>
                    </label>
                    <select
                      className="form-select"
                      id="statusId"
                      name="statusId"
                      value={formData.statusId}
                      onChange={handleInputChange}
                      disabled={loading}
                      style={{
                        border: '2px solid #e5e7eb',
                        borderRadius: '0.5rem',
                        padding: '0.75rem',
                        fontSize: '0.95rem',
                        transition: 'all 0.2s'
                      }}
                      onFocus={(e) => e.target.style.borderColor = '#10b981'}
                      onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
                    >
                      <option value="">-- Select a status --</option>
                      {statuses.map(status => (
                        <option key={status._id || status.id} value={status._id || status.id}>
                          {status.name}
                        </option>
                      ))}
                    </select>
                    <small className="text-muted d-block mt-2">Choose the current status of the request work</small>
                  </div>

                  {/* Remark Card */}
                  <div className="mb-4">
                    <label htmlFor="remark" className="form-label fw-bold mb-2" style={{ color: '#1f2937', fontSize: '0.95rem' }}>
                      💬 Work Progress Notes
                    </label>
                    <textarea
                      className="form-control"
                      id="remark"
                      name="remark"
                      rows="5"
                      placeholder="Add any notes about the work in progress, what you've done, what's pending, etc..."
                      value={formData.remark}
                      onChange={handleInputChange}
                      disabled={loading}
                      style={{
                        border: '2px solid #e5e7eb',
                        borderRadius: '0.5rem',
                        padding: '0.75rem',
                        fontSize: '0.9rem',
                        fontFamily: 'inherit',
                        resize: 'vertical',
                        transition: 'all 0.2s'
                      }}
                      onFocus={(e) => e.target.style.borderColor = '#10b981'}
                      onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
                    ></textarea>
                    <small className="text-muted d-block mt-2">Optional: Provide details about your progress</small>
                  </div>

                  {/* Info Box */}
                  <div className="alert alert-light p-3" style={{ background: '#f3f4f6', border: '1px solid #d1d5db', borderRadius: '0.5rem' }}>
                    <small className="text-muted">
                      💡 <strong>Tip:</strong> Add clear notes about what work has been done and what's remaining for this request.
                    </small>
                  </div>

                  {/* Submit Button */}
                  <div className="d-grid gap-2 mt-4">
                    <button 
                      type="submit" 
                      className="btn text-white" 
                      disabled={loading || !formData.statusId}
                      style={{
                        background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                        border: 'none',
                        borderRadius: '0.5rem',
                        padding: '0.75rem 1.5rem',
                        fontWeight: '600',
                        cursor: loading || !formData.statusId ? 'not-allowed' : 'pointer',
                        opacity: loading || !formData.statusId ? 0.6 : 1
                      }}
                    >
                      {loading ? (
                        <>
                          <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                          Updating...
                        </>
                      ) : (
                        '✓ Update Status'
                      )}
                    </button>
                  </div>
                </form>
              </>
            )}
          </div>

          {/* Modal Footer */}
          {!success && (
            <div className="modal-footer border-top" style={{ backgroundColor: '#f9fafb', padding: '1rem 2rem' }}>
              <button 
                type="button" 
                className="btn btn-outline-secondary" 
                onClick={handleClose}
                disabled={loading}
                style={{ borderRadius: '0.5rem' }}
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>
    </>
  )
}

export default UpdateRequestModal
