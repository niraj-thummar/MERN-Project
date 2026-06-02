import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { typeWisePersonAPI, serviceRequestTypeAPI, staffAPI } from '../../../utils/api'

function TypeWisePerson() {
  const navigate = useNavigate()
  const [data, setData] = useState([])
  const [requestTypes, setRequestTypes] = useState([])
  const [staffList, setStaffList] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [deleteItemId, setDeleteItemId] = useState(null)
  const [deleteItemName, setDeleteItemName] = useState('')

  useEffect(() => {
    loadRequestTypes()
    loadStaff()
    loadData()
  }, [])

  const loadRequestTypes = async () => {
    try {
      const response = await serviceRequestTypeAPI.getAll()
      if (Array.isArray(response)) {
        setRequestTypes(response)
      } else if (response.success && Array.isArray(response.data)) {
        setRequestTypes(response.data)
      }
    } catch (error) {
      console.error('Error loading request types:', error)
    }
  }

  const loadStaff = async () => {
    try {
      const response = await staffAPI.getAll()
      if (response.success && Array.isArray(response.data)) {
        setStaffList(response.data)
      }
    } catch (error) {
      console.error('Error loading staff:', error)
    }
  }

  const loadData = async () => {
    try {
      setLoading(true)
      setError('')
      const response = await typeWisePersonAPI.getAll()
      if (Array.isArray(response)) {
        setData(response)
      } else if (response.success && Array.isArray(response.data)) {
        setData(response.data)
      } else {
        setError(response.message || 'Failed to load type-wise persons')
      }
    } catch (error) {
      setError('Error loading type-wise persons: ' + error.message)
      console.error('Error:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleAdd = () => {
    navigate('/admin/type-wise-person/add')
  }

  const handleEdit = (id) => {
    navigate(`/admin/type-wise-person/edit/${id}`)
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
      const response = await typeWisePersonAPI.delete(deleteItemId)
      if (response.success) {
        setSuccess('Type-wise person deleted successfully!')
        setShowDeleteConfirm(false)
        setDeleteItemId(null)
        setDeleteItemName('')
        loadData()
        setTimeout(() => setSuccess(''), 3000)
      } else {
        setError(response.message || 'Failed to delete type-wise person')
      }
    } catch (err) {
      setError('Error deleting type-wise person: ' + err.message)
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
          <h2 className="mb-0">Type-Wise Personnel Master</h2>
          <small className="text-muted">Map request types to staff members</small>
        </div>
        <button className="btn btn-primary flex-shrink-0" onClick={handleAdd} style={{ whiteSpace: 'nowrap' }}>
          + Add New Mapping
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
          No type-wise persons found. <button className="btn btn-sm btn-primary" onClick={handleAdd}>
            Create one now
          </button>
        </div>
      ) : (
        <table className="table table-striped table-hover mt-4">
          <thead className="table-primary sticky-top">
            <tr>
              <th style={{ width: '5%' }}>ID</th>
              <th style={{ width: '25%' }}>Request Type</th>
              <th style={{ width: '25%' }}>Staff</th>
              <th style={{ width: '10%' }}>From Date</th>
              <th style={{ width: '10%' }}>To Date</th>
              <th style={{ width: '10%' }} className="text-center">Actions</th>
            </tr>
          </thead>
          <tbody>
            {data.map((item, index) => {
              // Handle IDs that might be populated objects
              const serviceRequestTypeId = typeof item.serviceRequestTypeId === 'object' ? item.serviceRequestTypeId?._id : item.serviceRequestTypeId
              
              const requestTypeName = requestTypes.find(r => r._id === serviceRequestTypeId)?.serviceRequestTypeName || 'N/A'
              
              // Get staff name from multiple sources (in order of preference)
              let staffName = 'N/A'
              if (item.staffName && item.staffName.trim()) {
                staffName = item.staffName  // Direct staffName on record
              } else if (typeof item.staffId === 'object' && item.staffId) {
                staffName = item.staffId?.name || item.staffId?.staffName || 'N/A'  // From populated staffId
              }
              
              return (
                <tr key={item._id}>
                  <td>{index + 1}</td>
                  <td><strong>{requestTypeName}</strong></td>
                  <td>{staffName}</td>
                  <td>{item.fromDate ? new Date(item.fromDate).toLocaleDateString() : '-'}</td>
                  <td>{item.toDate ? new Date(item.toDate).toLocaleDateString() : '-'}</td>
                  <td className="text-center">
                    <div className="d-flex justify-content-center gap-2" style={{ whiteSpace: 'nowrap' }}>
                      <button className="btn btn-sm btn-warning" onClick={() => handleEdit(item._id)} title="Edit">
                        ✏️ Edit
                      </button>
                      <button className="btn btn-sm btn-danger" onClick={() => handleDeleteClick(item._id, requestTypeName)} title="Delete">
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

export default TypeWisePerson
