import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { serviceDeptAPI, campusAPI } from '../../../utils/api'
import { useAuth } from '../../../Context/AuthContext'

function ServiceDepartmentForm() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const [loading, setLoading] = useState(id ? true : false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [campuses, setCampuses] = useState([])

  const [formData, setFormData] = useState({
    serviceDeptName: '',
    campusId: '',
    description: '',
    ccEmailToCsv: '',
    isRequestTitleDisable: false
  })

  const [formErrors, setFormErrors] = useState({})

  useEffect(() => {
    loadCampuses()
    if (id) {
      loadServiceDept()
    }
  }, [id])

  const loadCampuses = async () => {
    try {
      const response = await campusAPI.getAll()
      if (response.success && Array.isArray(response.data)) {
        setCampuses(response.data)
      } else if (Array.isArray(response)) {
        setCampuses(response)
      }
    } catch (err) {
      console.error('Error loading campuses:', err)
    }
  }

  const loadServiceDept = async () => {
    try {
      setLoading(true)
      const response = await serviceDeptAPI.getById(id)
      if (response.success && response.data) {
        setFormData(response.data)
        setError('')
      } else {
        setError(response.message || 'Failed to load service department')
      }
    } catch (err) {
      setError('Error loading service department: ' + err.message)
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
    if (!formData.serviceDeptName.trim()) {
      errors.serviceDeptName = 'Department name is required'
    }
    if (!formData.campusId) {
      errors.campusId = 'Campus is required'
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
        response = await serviceDeptAPI.update(id, formData)
      } else {
        // Add createdBy when creating new department
        const dataToCreate = {
          ...formData,
          createdBy: user?._id || user?.id
        }
        response = await serviceDeptAPI.create(dataToCreate)
      }

      if (response.success) {
        setSuccess(id ? 'Service department updated successfully!' : 'Service department created successfully!')
        setTimeout(() => {
          navigate('/admin/service-department')
        }, 1500)
      } else {
        setError(response.message || 'Failed to save service department')
      }
    } catch (err) {
      setError('Error saving service department: ' + err.message)
      console.error('Error:', err)
    } finally {
      setSaving(false)
    }
  }

  const handleCancel = () => {
    navigate('/admin/service-department')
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
          <h2>{id ? 'Edit Service Department' : 'Add New Service Department'}</h2>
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
        <div className="row">
          <div className="col-md-6 mb-3">
            <label htmlFor="serviceDeptName" className="form-label">
              Department Name <span className="text-danger">*</span>
            </label>
            <input
              type="text"
              className={`form-control ${formErrors.serviceDeptName ? 'is-invalid' : ''}`}
              id="serviceDeptName"
              name="serviceDeptName"
              value={formData.serviceDeptName}
              onChange={handleInputChange}
              placeholder="Enter department name"
            />
            {formErrors.serviceDeptName && (
              <div className="invalid-feedback">{formErrors.serviceDeptName}</div>
            )}
          </div>

          <div className="col-md-6 mb-3">
            <label htmlFor="campusId" className="form-label">
              Campus <span className="text-danger">*</span>
            </label>
            <select
              className={`form-control ${formErrors.campusId ? 'is-invalid' : ''}`}
              id="campusId"
              name="campusId"
              value={formData.campusId}
              onChange={handleInputChange}
            >
              <option value="">-- Select Campus --</option>
              {campuses.map(campus => (
                <option key={campus._id} value={campus._id}>
                  {campus.campusName || campus.name}
                </option>
              ))}
            </select>
            {formErrors.campusId && (
              <div className="invalid-feedback">{formErrors.campusId}</div>
            )}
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

        <div className="mb-3">
          <label htmlFor="ccEmailToCsv" className="form-label">
            CC Email (CSV)
          </label>
          <input
            type="text"
            className="form-control"
            id="ccEmailToCsv"
            name="ccEmailToCsv"
            value={formData.ccEmailToCsv}
            onChange={handleInputChange}
            placeholder="Enter emails separated by comma"
          />
        </div>

        <div className="mb-3">
          <div className="form-check">
            <input
              className="form-check-input"
              type="checkbox"
              id="isRequestTitleDisable"
              name="isRequestTitleDisable"
              checked={formData.isRequestTitleDisable}
              onChange={handleInputChange}
            />
            <label className="form-check-label" htmlFor="isRequestTitleDisable">
              Disable Request Title
            </label>
          </div>
        </div>

        <div className="d-flex gap-2 mt-4">
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? (
              <>
                <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                Saving...
              </>
            ) : (
              id ? 'Update Department' : 'Create Department'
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

export default ServiceDepartmentForm
