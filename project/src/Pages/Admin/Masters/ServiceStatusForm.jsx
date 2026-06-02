import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { statusAPI } from '../../../utils/api'
import { useAuth } from '../../../Context/AuthContext'

function ServiceStatusForm() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const [loading, setLoading] = useState(id ? true : false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const [formData, setFormData] = useState({
    name: '',
    systemName: '',
    sequence: '',
    description: '',
    cssClass: '',
    isOpen: true,
    isNoFurtherActionRequired: false,
    isAllowedForTechnician: true
  })

  const [formErrors, setFormErrors] = useState({})

  // Load service status details if editing
  useEffect(() => {
    if (id) {
      loadStatus()
    }
  }, [id])

  const loadStatus = async () => {
    try {
      setLoading(true)
      const response = await statusAPI.getById(id)
      if (response.success && response.data) {
        setFormData(response.data)
        setError('')
      } else {
        setError(response.message || 'Failed to load service status')
      }
    } catch (err) {
      setError('Error loading service status: ' + err.message)
      console.error('Error:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }))
    // Clear field error when user starts editing
    if (formErrors[name]) {
      setFormErrors(prev => ({
        ...prev,
        [name]: ''
      }))
    }
  }

  const validateForm = () => {
    const errors = {}
    if (!formData.name.trim()) {
      errors.name = 'Status name is required'
    }
    if (!formData.systemName.trim()) {
      errors.systemName = 'System name is required'
    }
    if (formData.sequence && isNaN(formData.sequence)) {
      errors.sequence = 'Sequence must be a number'
    }
    if (formData.name.length > 250) {
      errors.name = 'Status name cannot exceed 250 characters'
    }
    if (formData.systemName.length > 100) {
      errors.systemName = 'System name cannot exceed 100 characters'
    }
    if (formData.description && formData.description.length > 250) {
      errors.description = 'Description cannot exceed 250 characters'
    }
    if (formData.cssClass && formData.cssClass.length > 250) {
      errors.cssClass = 'CSS class cannot exceed 250 characters'
    }
    return errors
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    const errors = validateForm()
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors)
      return
    }

    try {
      setSaving(true)
      setError('')
      setSuccess('')

      let response
      if (id) {
        // Update existing status
        response = await statusAPI.update(id, formData)
      } else {
        // Create new status with userId
        const dataToCreate = {
          ...formData,
          userId: user?._id || user?.id
        }
        response = await statusAPI.create(dataToCreate)
      }

      if (response.success) {
        setSuccess(id ? 'Service status updated successfully!' : 'Service status created successfully!')
        setTimeout(() => {
          navigate('/admin/service-status')
        }, 1500)
      } else {
        setError(response.message || 'Failed to save service status')
      }
    } catch (err) {
      setError('Error saving service status: ' + err.message)
      console.error('Error:', err)
    } finally {
      setSaving(false)
    }
  }

  const handleCancel = () => {
    navigate('/admin/service-status')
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
    <div className="container mt-4">
      <div className="row mb-3">
        <div className="col-md-8">
          <h2>{id ? 'Edit Service Status' : 'Add New Service Status'}</h2>
        </div>
        <div className="col-md-4 text-end">
          <button 
            className="btn btn-secondary" 
            onClick={handleCancel}
          >
            ← Back to List
          </button>
        </div>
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

      <form onSubmit={handleSubmit} className="card card-body">
        <div className="row">
          <div className="col-md-6 mb-3">
            <label htmlFor="name" className="form-label">
              Status Name <span className="text-danger">*</span>
            </label>
            <input
              type="text"
              className={`form-control ${formErrors.name ? 'is-invalid' : ''}`}
              id="name"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              placeholder="e.g., Pending, In Progress, Completed"
            />
            {formErrors.name && (
              <div className="invalid-feedback">{formErrors.name}</div>
            )}
          </div>

          <div className="col-md-6 mb-3">
            <label htmlFor="systemName" className="form-label">
              System Name <span className="text-danger">*</span>
            </label>
            <input
              type="text"
              className={`form-control ${formErrors.systemName ? 'is-invalid' : ''}`}
              id="systemName"
              name="systemName"
              value={formData.systemName}
              onChange={handleInputChange}
              placeholder="e.g., PENDING, IN_PROGRESS, COMPLETED"
            />
            {formErrors.systemName && (
              <div className="invalid-feedback">{formErrors.systemName}</div>
            )}
          </div>
        </div>

        <div className="row">
          <div className="col-md-6 mb-3">
            <label htmlFor="sequence" className="form-label">
              Sequence
            </label>
            <input
              type="number"
              className={`form-control ${formErrors.sequence ? 'is-invalid' : ''}`}
              id="sequence"
              name="sequence"
              value={formData.sequence}
              onChange={handleInputChange}
              placeholder="Enter sequence number"
            />
            {formErrors.sequence && (
              <div className="invalid-feedback">{formErrors.sequence}</div>
            )}
          </div>

          <div className="col-md-6 mb-3">
            <label htmlFor="cssClass" className="form-label">
              CSS Class
            </label>
            <input
              type="text"
              className={`form-control ${formErrors.cssClass ? 'is-invalid' : ''}`}
              id="cssClass"
              name="cssClass"
              value={formData.cssClass}
              onChange={handleInputChange}
              placeholder="e.g., badge-warning, badge-danger"
            />
            {formErrors.cssClass && (
              <div className="invalid-feedback">{formErrors.cssClass}</div>
            )}
          </div>
        </div>

        <div className="mb-3">
          <label htmlFor="description" className="form-label">
            Description
          </label>
          <textarea
            className={`form-control ${formErrors.description ? 'is-invalid' : ''}`}
            id="description"
            name="description"
            value={formData.description}
            onChange={handleInputChange}
            rows="3"
            placeholder="Enter status description"
          ></textarea>
          {formErrors.description && (
            <div className="invalid-feedback">{formErrors.description}</div>
          )}
        </div>

        <div className="row mb-3">
          <div className="col-md-4">
            <div className="form-check">
              <input
                className="form-check-input"
                type="checkbox"
                id="isOpen"
                name="isOpen"
                checked={formData.isOpen}
                onChange={handleInputChange}
              />
              <label className="form-check-label" htmlFor="isOpen">
                Is Open
              </label>
            </div>
          </div>

          <div className="col-md-4">
            <div className="form-check">
              <input
                className="form-check-input"
                type="checkbox"
                id="isNoFurtherActionRequired"
                name="isNoFurtherActionRequired"
                checked={formData.isNoFurtherActionRequired}
                onChange={handleInputChange}
              />
              <label className="form-check-label" htmlFor="isNoFurtherActionRequired">
                No Further Action Required
              </label>
            </div>
          </div>

          <div className="col-md-4">
            <div className="form-check">
              <input
                className="form-check-input"
                type="checkbox"
                id="isAllowedForTechnician"
                name="isAllowedForTechnician"
                checked={formData.isAllowedForTechnician}
                onChange={handleInputChange}
              />
              <label className="form-check-label" htmlFor="isAllowedForTechnician">
                Allowed for Technician
              </label>
            </div>
          </div>
        </div>

        <div className="d-flex gap-2 mt-4">
          <button
            type="submit"
            className="btn btn-primary"
            disabled={saving}
          >
            {saving ? (
              <>
                <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                Saving...
              </>
            ) : (
              id ? 'Update Status' : 'Create Status'
            )}
          </button>
          <button
            type="button"
            className="btn btn-outline-secondary"
            onClick={handleCancel}
            disabled={saving}
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  )
}

export default ServiceStatusForm
