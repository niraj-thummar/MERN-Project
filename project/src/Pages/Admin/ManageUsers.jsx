import { useState, useEffect } from 'react'
import { userAPI } from '../../utils/api'

function ManageUsers() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [deleteUserId, setDeleteUserId] = useState(null)
  const [deleteUserName, setDeleteUserName] = useState('')

  const [formData, setFormData] = useState({
    email: '',
    password: '',
    role: 'user',
    staffId: ''
  })
  const [formErrors, setFormErrors] = useState({})

  // Fetch users on mount
  useEffect(() => {
    loadUsers()
  }, [])

  const loadUsers = async () => {
    try {
      setLoading(true)
      const response = await userAPI.getAll()
      if (response.success && response.data) {
        setUsers(response.data)
      } else {
        setError('Failed to load users')
      }
    } catch (err) {
      setError('Error loading users')
      console.error('Error:', err)
    } finally {
      setLoading(false)
    }
  }

  const resetForm = () => {
    setFormData({
      email: '',
      password: '',
      role: 'user',
      staffId: ''
    })
    setFormErrors({})
    setIsEditing(false)
    setEditingId(null)
  }

  const validateForm = () => {
    const errors = {}

    if (!formData.email.trim()) {
      errors.email = 'Email is required'
    } else if (!formData.email.includes('@')) {
      errors.email = 'Valid email is required'
    }

    if (!isEditing && !formData.password.trim()) {
      errors.password = 'Password is required'
    } else if (formData.password && formData.password.length < 6) {
      errors.password = 'Password must be at least 6 characters'
    }

    if (!formData.role) {
      errors.role = 'Role is required'
    }

    return errors
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleAdd = () => {
    resetForm()
    setShowModal(true)
  }

  const handleEdit = (user) => {
    setFormData({
      email: user.email,
      password: '',
      role: user.role,
      staffId: user.staffId || ''
    })
    setEditingId(user._id)
    setIsEditing(true)
    setShowModal(true)
  }

  const handleSave = async () => {
    const errors = validateForm()
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors)
      return
    }

    try {
      const dataToSend = {
        email: formData.email,
        role: formData.role,
        staffId: formData.staffId
      }

      // Only include password if it's provided
      if (formData.password.trim()) {
        dataToSend.password = formData.password
      }

      let response
      if (isEditing) {
        response = await userAPI.update(editingId, dataToSend)
      } else {
        // For new user, password is required
        if (!formData.password.trim()) {
          setFormErrors({ password: 'Password is required' })
          return
        }
        dataToSend.password = formData.password
        response = await userAPI.create(dataToSend)
      }

      if (response.success) {
        await loadUsers()
        setShowModal(false)
        resetForm()
      } else {
        setError(response.message || 'Failed to save user')
      }
    } catch (err) {
      setError('Error saving user')
      console.error('Error:', err)
    }
  }

  const handleDeleteClick = (user) => {
    setDeleteUserId(user._id)
    setDeleteUserName(user.email)
    setShowDeleteConfirm(true)
  }

  const handleConfirmDelete = async () => {
    try {
      const response = await userAPI.delete(deleteUserId)
      if (response.success) {
        await loadUsers()
        setShowDeleteConfirm(false)
        setDeleteUserId(null)
        setDeleteUserName('')
      } else {
        setError(response.message || 'Failed to delete user')
      }
    } catch (err) {
      setError('Error deleting user')
      console.error('Error:', err)
    }
  }

  const getRoleBadge = (role) => {
    switch (role) {
      case 'admin':
        return <span className="badge bg-danger">Admin</span>
      case 'hod':
        return <span className="badge bg-warning text-dark">HOD</span>
      case 'technician':
        return <span className="badge bg-info">Technician</span>
      case 'user':
        return <span className="badge bg-success">User</span>
      default:
        return <span className="badge bg-secondary">{role}</span>
    }
  }

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="fw-bold">Manage Users</h2>
        <button className="btn btn-primary" onClick={handleAdd}>
          + Add New User
        </button>
      </div>

      {error && (
        <div className="alert alert-danger alert-dismissible fade show" role="alert">
          {error}
          <button type="button" className="btn-close" onClick={() => setError('')}></button>
        </div>
      )}

      <div className="card shadow-sm border-0">
        <div className="card-body">
          {loading ? (
            <p className="text-muted text-center">Loading users...</p>
          ) : users.length === 0 ? (
            <p className="text-muted text-center">No users found</p>
          ) : (
            <div className="table-responsive">
              <table className="table table-striped table-hover">
                <thead className="table-dark">
                  <tr>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Staff ID</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map(user => (
                    <tr key={user._id}>
                      <td>{user.email}</td>
                      <td>{getRoleBadge(user.role)}</td>
                      <td>{user.staffId || '-'}</td>
                      <td>
                        <button
                          className="btn btn-sm btn-outline-warning me-2"
                          onClick={() => handleEdit(user)}
                        >
                          Edit
                        </button>
                        <button
                          className="btn btn-sm btn-outline-danger"
                          onClick={() => handleDeleteClick(user)}
                        >
                          Delete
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

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="modal d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">
                  {isEditing ? 'Edit User' : 'Add New User'}
                </h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => {
                    setShowModal(false)
                    resetForm()
                  }}
                ></button>
              </div>
              <div className="modal-body">
                <div className="mb-3">
                  <label className="form-label fw-bold">Email *</label>
                  <input
                    type="email"
                    className={`form-control ${formErrors.email ? 'is-invalid' : ''}`}
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                  />
                  {formErrors.email && (
                    <div className="invalid-feedback d-block">{formErrors.email}</div>
                  )}
                </div>

                <div className="mb-3">
                  <label className="form-label fw-bold">
                    Password {!isEditing && '*'}
                  </label>
                  <input
                    type="password"
                    className={`form-control ${formErrors.password ? 'is-invalid' : ''}`}
                    name="password"
                    value={formData.password}
                    onChange={handleInputChange}
                    placeholder={isEditing ? 'Leave blank to keep current password' : 'Enter password'}
                  />
                  {formErrors.password && (
                    <div className="invalid-feedback d-block">{formErrors.password}</div>
                  )}
                </div>

                <div className="mb-3">
                  <label className="form-label fw-bold">Role *</label>
                  <select
                    className={`form-select ${formErrors.role ? 'is-invalid' : ''}`}
                    name="role"
                    value={formData.role}
                    onChange={handleInputChange}
                  >
                    <option value="user">User</option>
                    <option value="technician">Technician</option>
                    <option value="hod">HOD</option>
                    <option value="admin">Admin</option>
                  </select>
                  {formErrors.role && (
                    <div className="invalid-feedback d-block">{formErrors.role}</div>
                  )}
                </div>

                <div className="mb-3">
                  <label className="form-label fw-bold">Staff ID</label>
                  <input
                    type="text"
                    className="form-control"
                    name="staffId"
                    value={formData.staffId}
                    onChange={handleInputChange}
                    placeholder="Optional"
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => {
                    setShowModal(false)
                    resetForm()
                  }}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={handleSave}
                >
                  {isEditing ? 'Update' : 'Add'} User
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="modal d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header bg-danger text-white">
                <h5 className="modal-title">Confirm Delete</h5>
                <button
                  type="button"
                  className="btn-close btn-close-white"
                  onClick={() => setShowDeleteConfirm(false)}
                ></button>
              </div>
              <div className="modal-body">
                <p>Are you sure you want to delete the user?</p>
                <p className="fw-bold text-danger">{deleteUserName}</p>
                <p className="text-muted small">This action cannot be undone.</p>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowDeleteConfirm(false)}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn btn-danger"
                  onClick={handleConfirmDelete}
                >
                  Delete User
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

export default ManageUsers
