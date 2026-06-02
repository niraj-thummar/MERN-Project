import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { serviceTypeAPI } from '../../../utils/api'

function ServiceType() {
  const navigate = useNavigate()
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [deleteItemId, setDeleteItemId] = useState(null)
  const [deleteItemName, setDeleteItemName] = useState('')

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      setLoading(true)
      setError('')
      const response = await serviceTypeAPI.getAll()
      if (response.success && response.data) {
        setData(response.data)
      } else if (Array.isArray(response.data)) {
        setData(response.data)
      } else {
        setError(response.message || 'Failed to load service types')
      }
    } catch (err) {
      setError('Error loading service types: ' + err.message)
      console.error('Error:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleAdd = () => {
    navigate('/admin/service-type/add')
  }

  const handleEdit = (id) => {
    navigate(`/admin/service-type/edit/${id}`)
  }

  const handleDeleteClick = (id, name) => {
    setDeleteItemId(id)
    setDeleteItemName(name)
    setShowDeleteConfirm(true)
  }

  const handleDeleteCancel = () => {
    setShowDeleteConfirm(false)
    setDeleteItemId(null)
    setDeleteItemName('')
  }

  const handleDeleteConfirm = async () => {
    try {
      const response = await serviceTypeAPI.delete(deleteItemId)
      if (response.success) {
        setSuccess('Service type deleted successfully!')
        setShowDeleteConfirm(false)
        setDeleteItemId(null)
        setDeleteItemName('')
        loadData()
        setTimeout(() => setSuccess(''), 3000)
      } else {
        setError(response.message || 'Failed to delete service type')
      }
    } catch (err) {
      setError('Error deleting service type: ' + err.message)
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
          <h2 className="mb-0">Service Type Master</h2>
          <small className="text-muted">Manage service types and categories</small>
        </div>
        <button className="btn btn-primary flex-shrink-0" onClick={handleAdd} style={{ whiteSpace: 'nowrap' }}>
          + Add New Type
        </button>
      </div>

      {error && (
        <div className="alert alert-danger alert-dismissible fade show" role="alert">
          {error}
          <button type="button" className="btn-close" onClick={() => setError('')}></button>
        </div>
      )}

      {success && (
        <div className="alert alert-success alert-dismissible fade show" role="alert">
          {success}
          <button type="button" className="btn-close" onClick={() => setSuccess('')}></button>
        </div>
      )}

      {data.length === 0 ? (
        <div className="alert alert-info">
          No service types found. <button className="btn btn-sm btn-primary" onClick={handleAdd}>
            Create one now
          </button>
        </div>
      ) : (
        <table className="table table-striped table-hover mt-4">
          <thead className="table-primary sticky-top">
            <tr>
              <th style={{ width: '5%' }}>ID</th>
              <th style={{ width: '25%' }}>Service Type Name</th>
              <th style={{ width: '30%' }}>Description</th>
              <th style={{ width: '10%' }}>Sequence</th>
              <th style={{ width: '10%' }}>For Staff</th>
              <th style={{ width: '10%' }} className="text-center">Actions</th>
            </tr>
          </thead>
          <tbody>
            {data.map((item, index) => (
              <tr key={item._id}>
                <td>{index + 1}</td>
                <td><strong>{item.serviceTypeName}</strong></td>
                <td>{item.description || '-'}</td>
                <td>{item.sequence || '-'}</td>
                <td>{item.isForStaff ? '✓' : '✗'}</td>
                <td className="text-center">
                  <div className="d-flex justify-content-center gap-2" style={{ whiteSpace: 'nowrap' }}>
                    <button className="btn btn-sm btn-warning" onClick={() => handleEdit(item._id)} title="Edit">
                      ✏️ Edit
                    </button>
                    <button className="btn btn-sm btn-danger" onClick={() => handleDeleteClick(item._id, item.serviceTypeName)} title="Delete">
                      🗑️ Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {showDeleteConfirm && (
        <div className="modal d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header bg-danger text-white">
                <h5 className="modal-title">Confirm Delete</h5>
                <button type="button" className="btn-close btn-close-white" onClick={handleDeleteCancel}></button>
              </div>
              <div className="modal-body">
                <p>Are you sure you want to delete "<strong>{deleteItemName}</strong>"?</p>
                <p className="text-muted">This action cannot be undone.</p>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={handleDeleteCancel}>
                  Cancel
                </button>
                <button type="button" className="btn btn-danger" onClick={handleDeleteConfirm}>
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

export default ServiceType
