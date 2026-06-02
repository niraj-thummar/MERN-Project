import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { statusAPI } from '../../../utils/api'

function ServiceStatus() {
  const navigate = useNavigate()
  const [statuses, setStatuses] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [deleteStatusId, setDeleteStatusId] = useState(null)
  const [deleteStatusName, setDeleteStatusName] = useState('')

  // Load all service statuses on mount
  useEffect(() => {
    loadStatuses()
  }, [])

  const loadStatuses = async () => {
    try {
      setLoading(true)
      setError('')
      const response = await statusAPI.getAll()
      if (response.success && response.data) {
        setStatuses(response.data)
      } else {
        setError(response.message || 'Failed to load service statuses')
      }
    } catch (err) {
      setError('Error loading service statuses: ' + err.message)
      console.error('Error:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleAddStatus = () => {
    navigate('/admin/service-status/add')
  }

  const handleEditStatus = (id) => {
    navigate(`/admin/service-status/edit/${id}`)
  }

  const handleDeleteClick = (id, name) => {
    setDeleteStatusId(id)
    setDeleteStatusName(name)
    setShowDeleteConfirm(true)
  }

  const handleDeleteCancel = () => {
    setShowDeleteConfirm(false)
    setDeleteStatusId(null)
    setDeleteStatusName('')
  }

  const handleDeleteConfirm = async () => {
    try {
      const response = await statusAPI.delete(deleteStatusId)
      if (response.success) {
        setSuccess('Service status deleted successfully!')
        setShowDeleteConfirm(false)
        setDeleteStatusId(null)
        setDeleteStatusName('')
        loadStatuses()
        setTimeout(() => setSuccess(''), 3000)
      } else {
        setError(response.message || 'Failed to delete service status')
      }
    } catch (err) {
      setError('Error deleting service status: ' + err.message)
      console.error('Error:', err)
    }
  }

  if (loading) {
    return (
      <div className="container mt-4">
        <div className="spinner-border" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    )
  }

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-5 gap-3 flex-wrap">
        <div className="flex-grow-1">
          <h2 className="mb-0">Service Request Status Master</h2>
          <small className="text-muted">Manage service request statuses and states</small>
        </div>
        <button 
          className="btn btn-primary flex-shrink-0"
          onClick={handleAddStatus}
          style={{ whiteSpace: 'nowrap' }}
        >
          + Add New Status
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

      {success && (
        <div className="alert alert-success alert-dismissible fade show" role="alert">
          {success}
          <button 
            type="button" 
            className="btn-close" 
            onClick={() => setSuccess('')}
          ></button>
        </div>
      )}

      {statuses.length === 0 ? (
        <div className="alert alert-info">
          No service statuses found. <button 
            className="btn btn-sm btn-primary" 
            onClick={handleAddStatus}
          >
            Create one now
          </button>
        </div>
      ) : (
        <table className="table table-striped table-hover mt-4">
          <thead className="table-primary sticky-top">
            <tr>
              <th style={{ width: '5%' }}>ID</th>
              <th style={{ width: '15%' }}>Status Name</th>
              <th style={{ width: '15%' }}>System Name</th>
              <th style={{ width: '10%' }}>Sequence</th>
              <th style={{ width: '20%' }}>Description</th>
              <th style={{ width: '10%' }} className="text-center">Actions</th>
            </tr>
          </thead>
          <tbody>
            {statuses.map((status, index) => (
              <tr key={status._id}>
                <td>{index + 1}</td>
                <td><strong>{status.name}</strong></td>
                <td>{status.systemName}</td>
                <td>{status.sequence || '-'}</td>
                <td>{status.description || '-'}</td>
                <td className="text-center">
                  <div className="d-flex justify-content-center gap-2" style={{ whiteSpace: 'nowrap' }}>
                    <button
                      className="btn btn-sm btn-warning"
                      onClick={() => handleEditStatus(status._id)}
                      title="Edit this status"
                    >
                      ✏️ Edit
                    </button>
                    <button
                      className="btn btn-sm btn-danger"
                      onClick={() => handleDeleteClick(status._id, status.name)}
                      title="Delete this status"
                    >
                      🗑️ Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="modal d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header bg-danger text-white">
                <h5 className="modal-title">Confirm Delete</h5>
                <button 
                  type="button" 
                  className="btn-close btn-close-white"
                  onClick={handleDeleteCancel}
                ></button>
              </div>
              <div className="modal-body">
                <p>Are you sure you want to delete the service status "<strong>{deleteStatusName}</strong>"?</p>
                <p className="text-muted">This action cannot be undone.</p>
              </div>
              <div className="modal-footer">
                <button 
                  type="button" 
                  className="btn btn-secondary"
                  onClick={handleDeleteCancel}
                >
                  Cancel
                </button>
                <button 
                  type="button" 
                  className="btn btn-danger"
                  onClick={handleDeleteConfirm}
                >
                  Delete Permanently
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

export default ServiceStatus
