import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { deptPersonAPI, serviceDeptAPI, staffAPI } from '../../../utils/api'
import { useAuth } from '../../../Context/AuthContext'

function ServiceDepartmentPersonForm() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const [loading, setLoading] = useState(id ? true : false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [serviceDepts, setServiceDepts] = useState([])
  const [staffList, setStaffList] = useState([])

  const [formData, setFormData] = useState({
    serviceDeptId: '',
    staffId: '',
    fromDate: '',
    toDate: '',
    description: '',
    isHODStaff: false
  })

  const [formErrors, setFormErrors] = useState({})

  useEffect(() => {
    loadDepartments()
    loadStaff()
    if (id) {
      loadDeptPerson()
    }
  }, [id])

  const loadDepartments = async () => {
    try {
      const response = await serviceDeptAPI.getAll()
      if (response.success && Array.isArray(response.data)) {
        setServiceDepts(response.data)
      }
    } catch (err) {
      console.error('Error loading departments:', err)
    }
  }

  const loadStaff = async () => {
    try {
      const response = await staffAPI.getAll()
      if (response.success && Array.isArray(response.data)) {
        setStaffList(response.data)
      }
    } catch (err) {
      console.error('Error loading staff:', err)
    }
  }

  const loadDeptPerson = async () => {
    try {
      setLoading(true)
      const response = await deptPersonAPI.getById(id)
      if (response.success && response.data) {
        setFormData(response.data)
        setError('')
      } else {
        setError(response.message || 'Failed to load department person')
      }
    } catch (err) {
      setError('Error loading department person: ' + err.message)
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
    if (!formData.serviceDeptId) {
      errors.serviceDeptId = 'Service Department is required'
    }
    if (!formData.staffId) {
      errors.staffId = 'Staff is required'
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
        response = await deptPersonAPI.update(id, formData)
      } else {
        response = await deptPersonAPI.create({
          ...formData,
          createdBy: user?._id || user?.id
        })
      }

      if (response.success) {
        setSuccess(id ? 'Department person updated successfully!' : 'Department person created successfully!')
        setTimeout(() => {
          navigate('/admin/dept-person')
        }, 1500)
      } else {
        setError(response.message || 'Failed to save department person')
      }
    } catch (err) {
      setError('Error saving department person: ' + err.message)
      console.error('Error:', err)
    } finally {
      setSaving(false)
    }
  }

  const handleCancel = () => {
    navigate('/admin/dept-person')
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
          <h2>{id ? 'Edit Department Person' : 'Add New Department Person'}</h2>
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

          <div className="col-md-6 mb-3">
            <label htmlFor="staffId" className="form-label">
              Staff <span className="text-danger">*</span>
            </label>
            <select
              className={`form-control ${formErrors.staffId ? 'is-invalid' : ''}`}
              id="staffId"
              name="staffId"
              value={formData.staffId}
              onChange={handleInputChange}
            >
              <option value="">-- Select Staff --</option>
              {staffList.map(staff => (
                <option key={staff._id} value={staff._id}>
                  {staff.staffName || staff.name}
                </option>
              ))}
            </select>
            {formErrors.staffId && (
              <div className="invalid-feedback">{formErrors.staffId}</div>
            )}
          </div>
        </div>

        <div className="row">
          <div className="col-md-6 mb-3">
            <label htmlFor="fromDate" className="form-label">
              From Date
            </label>
            <input
              type="date"
              className="form-control"
              id="fromDate"
              name="fromDate"
              value={formData.fromDate}
              onChange={handleInputChange}
            />
          </div>

          <div className="col-md-6 mb-3">
            <label htmlFor="toDate" className="form-label">
              To Date
            </label>
            <input
              type="date"
              className="form-control"
              id="toDate"
              name="toDate"
              value={formData.toDate}
              onChange={handleInputChange}
            />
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
          <div className="form-check">
            <input
              className="form-check-input"
              type="checkbox"
              id="isHODStaff"
              name="isHODStaff"
              checked={formData.isHODStaff}
              onChange={handleInputChange}
            />
            <label className="form-check-label" htmlFor="isHODStaff">
              Is HOD Staff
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
              id ? 'Update Person' : 'Create Person'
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

export default ServiceDepartmentPersonForm
