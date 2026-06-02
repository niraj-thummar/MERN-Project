import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { serviceTypeAPI } from '../../../utils/api'
import { useAuth } from '../../../Context/AuthContext'

function ServiceTypeForm() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const [loading, setLoading] = useState(id ? true : false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const [formData, setFormData] = useState({
    serviceTypeName: '',
    description: '',
    sequence: '',
    isForStaff: false
  })

  const [formErrors, setFormErrors] = useState({})

  useEffect(() => {
    if (id) {
      loadServiceType()
    }
  }, [id])

  const loadServiceType = async () => {
    try {
      setLoading(true)
      const response = await serviceTypeAPI.getById(id)
      if (response.success && response.data) {
        setFormData(response.data)
        setError('')
      } else {
        setError(response.message || 'Failed to load service type')
      }
    } catch (err) {
      setError('Error loading service type: ' + err.message)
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
    if (formErrors[name]) {
      setFormErrors(prev => ({
        ...prev,
        [name]: ''
      }))
    }
  }

  const validateForm = () => {
    const errors = {}
    if (!formData.serviceTypeName.trim()) {
      errors.serviceTypeName = 'Service Type name is required'
    }
    if (formData.serviceTypeName.length > 250) {
      errors.serviceTypeName = 'Service Type name cannot exceed 250 characters'
    }
    if (formData.sequence && isNaN(formData.sequence)) {
      errors.sequence = 'Sequence must be a number'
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
        response = await serviceTypeAPI.update(id, formData)
      } else {
        response = await serviceTypeAPI.create({
          ...formData,
          userId: user?._id || user?.id
        })
      }

      if (response.success) {
        setSuccess(id ? 'Service type updated successfully!' : 'Service type created successfully!')
        setTimeout(() => {
          navigate('/admin/service-type')
        }, 1500)
      } else {
        setError(response.message || 'Failed to save service type')
      }
    } catch (err) {
      setError('Error saving service type: ' + err.message)
      console.error('Error:', err)
    } finally {
      setSaving(false)
    }
  }

  const handleCancel = () => {
    navigate('/admin/service-type')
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
          <h2>{id ? 'Edit Service Type' : 'Add New Service Type'}</h2>
        </div>
        <div className="col-md-4 text-end">
          <button className="btn btn-secondary" onClick={handleCancel}>
            ← Back to List
          </button>
        </div>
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

      <form onSubmit={handleSubmit} className="card card-body">
        <div className="mb-3">
          <label htmlFor="serviceTypeName" className="form-label">
            Service Type Name <span className="text-danger">*</span>
          </label>
          <input
            type="text"
            className={`form-control ${formErrors.serviceTypeName ? 'is-invalid' : ''}`}
            id="serviceTypeName"
            name="serviceTypeName"
            value={formData.serviceTypeName}
            onChange={handleInputChange}
            placeholder="Enter service type name"
          />
          {formErrors.serviceTypeName && (
            <div className="invalid-feedback">{formErrors.serviceTypeName}</div>
          )}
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
              placeholder="Enter sequence"
            />
            {formErrors.sequence && (
              <div className="invalid-feedback">{formErrors.sequence}</div>
            )}
          </div>

          <div className="col-md-6 mb-3">
            <div className="form-check mt-4">
              <input
                className="form-check-input"
                type="checkbox"
                id="isForStaff"
                name="isForStaff"
                checked={formData.isForStaff}
                onChange={handleInputChange}
              />
              <label className="form-check-label" htmlFor="isForStaff">
                Is For Staff
              </label>
            </div>
          </div>
        </div>

        <div className="mb-3">
          <label htmlFor="description" className="form-label">
            Description
          </label>
          <textarea
            className="form-control"
            id="description"
            name="description"
            value={formData.description}
            onChange={handleInputChange}
            rows="3"
            placeholder="Enter description"
          ></textarea>
        </div>

        <div className="d-flex gap-2 mt-4">
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? (
              <>
                <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                Saving...
              </>
            ) : (
              id ? 'Update Service Type' : 'Create Service Type'
            )}
          </button>
          <button type="button" className="btn btn-outline-secondary" onClick={handleCancel} disabled={saving}>
            Cancel
          </button>
        </div>
      </form>
    </div>
  )
}

export default ServiceTypeForm
