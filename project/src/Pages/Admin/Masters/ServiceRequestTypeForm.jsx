import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { serviceRequestTypeAPI, serviceTypeAPI, serviceDeptAPI } from '../../../utils/api'
import { useAuth } from '../../../Context/AuthContext'

function ServiceRequestTypeForm() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const [loading, setLoading] = useState(id ? true : false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [serviceTypes, setServiceTypes] = useState([])
  const [serviceDepts, setServiceDepts] = useState([])

  const [formData, setFormData] = useState({
    serviceRequestTypeName: '',
    serviceTypeId: '',
    serviceDeptId: '',
    description: '',
    sequence: ''
  })

  const [formErrors, setFormErrors] = useState({})

  useEffect(() => {
    loadServiceTypes()
    loadServiceDepts()
    if (id) {
      loadServiceRequestType()
    }
  }, [id])

  const loadServiceTypes = async () => {
    try {
      const response = await serviceTypeAPI.getAll()
      if (response.success && Array.isArray(response.data)) {
        setServiceTypes(response.data)
      }
    } catch (err) {
      console.error('Error loading service types:', err)
    }
  }

  const loadServiceDepts = async () => {
    try {
      const response = await serviceDeptAPI.getAll()
      if (response.success && Array.isArray(response.data)) {
        setServiceDepts(response.data)
      }
    } catch (err) {
      console.error('Error loading departments:', err)
    }
  }

  const loadServiceRequestType = async () => {
    try {
      setLoading(true)
      const response = await serviceRequestTypeAPI.getById(id)
      if (response.success && response.data) {
        setFormData(response.data)
        setError('')
      } else {
        setError(response.message || 'Failed to load service request type')
      }
    } catch (err) {
      setError('Error loading service request type: ' + err.message)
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
    if (!formData.serviceRequestTypeName.trim()) {
      errors.serviceRequestTypeName = 'Service Request Type name is required'
    }
    if (!formData.serviceTypeId) {
      errors.serviceTypeId = 'Service Type is required'
    }
    if (!formData.serviceDeptId) {
      errors.serviceDeptId = 'Service Department is required'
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
        response = await serviceRequestTypeAPI.update(id, formData)
      } else {
        response = await serviceRequestTypeAPI.create({
          ...formData,
          userId: user?._id || user?.id
        })
      }

      if (response.success) {
        setSuccess(id ? 'Service request type updated successfully!' : 'Service request type created successfully!')
        setTimeout(() => {
          navigate('/admin/service-request-type')
        }, 1500)
      } else {
        setError(response.message || 'Failed to save service request type')
      }
    } catch (err) {
      setError('Error saving service request type: ' + err.message)
      console.error('Error:', err)
    } finally {
      setSaving(false)
    }
  }

  const handleCancel = () => {
    navigate('/admin/service-request-type')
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
          <h2>{id ? 'Edit Service Request Type' : 'Add New Service Request Type'}</h2>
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
          <label htmlFor="serviceRequestTypeName" className="form-label">
            Service Request Type Name <span className="text-danger">*</span>
          </label>
          <input
            type="text"
            className={`form-control ${formErrors.serviceRequestTypeName ? 'is-invalid' : ''}`}
            id="serviceRequestTypeName"
            name="serviceRequestTypeName"
            value={formData.serviceRequestTypeName}
            onChange={handleInputChange}
            placeholder="Enter service request type name"
          />
          {formErrors.serviceRequestTypeName && (
            <div className="invalid-feedback">{formErrors.serviceRequestTypeName}</div>
          )}
        </div>

        <div className="row">
          <div className="col-md-6 mb-3">
            <label htmlFor="serviceTypeId" className="form-label">
              Service Type <span className="text-danger">*</span>
            </label>
            <select
              className={`form-control ${formErrors.serviceTypeId ? 'is-invalid' : ''}`}
              id="serviceTypeId"
              name="serviceTypeId"
              value={formData.serviceTypeId}
              onChange={handleInputChange}
            >
              <option value="">-- Select Service Type --</option>
              {serviceTypes.map(type => (
                <option key={type._id} value={type._id}>
                  {type.serviceTypeName}
                </option>
              ))}
            </select>
            {formErrors.serviceTypeId && (
              <div className="invalid-feedback">{formErrors.serviceTypeId}</div>
            )}
          </div>

          <div className="col-md-6 mb-3">
            <label htmlFor="serviceDeptId" className="form-label">
              Service Department <span className="text-danger">*</span>
            </label>
            <select
              className={`form-control ${formErrors.serviceDeptId ? 'is-invalid' : ''}`}
              id="serviceDeptId"
              name="serviceDeptId"
              value={formData.serviceDeptId}
              onChange={handleInputChange}
            >
              <option value="">-- Select Department --</option>
              {serviceDepts.map(dept => (
                <option key={dept._id} value={dept._id}>
                  {dept.serviceDeptName}
                </option>
              ))}
            </select>
            {formErrors.serviceDeptId && (
              <div className="invalid-feedback">{formErrors.serviceDeptId}</div>
            )}
          </div>
        </div>

        <div className="mb-3">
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
              id ? 'Update Type' : 'Create Type'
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

export default ServiceRequestTypeForm
