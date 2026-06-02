import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { serviceDeptAPI, campusAPI } from '../../../utils/api'

function ServiceDepartment() {
  const navigate = useNavigate()
  const [data, setData] = useState([])
  const [campuses, setCampuses] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [deleteItemId, setDeleteItemId] = useState(null)
  const [deleteItemName, setDeleteItemName] = useState('')

  useEffect(() => {
    loadCampuses()
    loadData()
  }, [])

  const loadCampuses = async () => {
    try {
      const response = await campusAPI.getAll()
      if (response.success && Array.isArray(response.data)) {
        setCampuses(response.data)
      } else if (Array.isArray(response)) {
        setCampuses(response)
      }
    } catch (error) {
      console.error('Error loading campuses:', error)
    }
  }

  const loadData = async () => {
    try {
      setLoading(true)
      setError('')
      const response = await serviceDeptAPI.getAll()
      if (response.success && Array.isArray(response.data)) {
        setData(response.data)
      } else if (Array.isArray(response)) {
        setData(response)
      } else {
        setError(response.message || 'Failed to load departments')
      }
    } catch (error) {
      setError('Error loading departments: ' + error.message)
      console.error('Error:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleAdd = () => {
    navigate('/admin/service-department/add')
  }

  const handleEdit = (id) => {
    navigate(`/admin/service-department/edit/${id}`)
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
      const response = await serviceDeptAPI.delete(deleteItemId)
      if (response.success) {
        setSuccess('Department deleted successfully!')
        setShowDeleteConfirm(false)
        setDeleteItemId(null)
        setDeleteItemName('')
        loadData()
        setTimeout(() => setSuccess(''), 3000)
      } else {
        setError(response.message || 'Failed to delete department')
      }
    } catch (err) {
      setError('Error deleting department: ' + err.message)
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
          <h2 className="mb-0">Service Department Master</h2>
          <small className="text-muted">Manage service departments and their campuses</small>
        </div>
        <button className="btn btn-primary flex-shrink-0" onClick={handleAdd} style={{ whiteSpace: 'nowrap' }}>
          + Add New Department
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
          No departments found. <button className="btn btn-sm btn-primary" onClick={handleAdd}>
            Create one now
          </button>
        </div>
      ) : (
        <table className="table table-striped table-hover mt-4">
          <thead className="table-primary sticky-top">
            <tr>
              <th style={{ width: '5%' }}>ID</th>
              <th style={{ width: '20%' }}>Department Name</th>
              <th style={{ width: '15%' }}>Campus</th>
              <th style={{ width: '35%' }}>Description</th>
              <th style={{ width: '10%' }} className="text-center">Actions</th>
            </tr>
          </thead>
          <tbody>
            {data.map((item, index) => {
              // Handle campusId as either ID or populated object
              const campusId = typeof item.campusId === 'object' ? item.campusId?._id : item.campusId
              const campus = campuses.find(c => c._id === campusId)
              const campusName = campus?.campusName || campus?.name || 'N/A'
              return (
                <tr key={item._id}>
                  <td>{index + 1}</td>
                  <td><strong>{item.serviceDeptName}</strong></td>
                  <td>{campusName}</td>
                  <td>{item.description || '-'}</td>
                  <td className="text-center">
                    <div className="d-flex justify-content-center gap-2" style={{ whiteSpace: 'nowrap' }}>
                      <button className="btn btn-sm btn-warning" onClick={() => handleEdit(item._id)} title="Edit">
                        ✏️ Edit
                      </button>
                      <button className="btn btn-sm btn-danger" onClick={() => handleDeleteClick(item._id, item.serviceDeptName)} title="Delete">
                        🗑️ Delete
                      </button>
                    </div>
                  </td>
                </tr>
              )
            })}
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

export default ServiceDepartment

