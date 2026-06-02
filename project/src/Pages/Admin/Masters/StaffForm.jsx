import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { staffAPI } from '../../../utils/api'

function StaffForm() {
  const navigate = useNavigate()
  const { id } = useParams()
  const isEditing = !!id

  const [loading, setLoading] = useState(isEditing)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    designation: '',
    mobile: '',
    isActive: true
  })

  useEffect(() => {
    if (isEditing) {
      loadStaff()
    }
  }, [id])

  const loadStaff = async () => {
    try {
      setLoading(true)
      const response = await staffAPI.getById(id)
      if (response.success) {
        const { _id, userId, ...staffData } = response.data
        setFormData({
          name: staffData.name || '',
          email: staffData.email || userId?.email || '',
          designation: staffData.designation || '',
          mobile: staffData.mobile || '',
          isActive: staffData.isActive !== false
        })
      } else {
        setError(response.message || 'Failed to load staff')
      }
    } catch (err) {
      setError('Error loading staff: ' + err.message)
      console.error('Error:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    // Validation
    if (!formData.name.trim()) {
      setError('Staff name is required')
      return
    }

    try {
      setSubmitting(true)
      setError('')
      setSuccess('')

      let response
      if (isEditing) {
        response = await staffAPI.update(id, formData)
        if (response.success) {
          setSuccess('Staff updated successfully!')
        } else {
          setError(response.message || 'Failed to update staff')
        }
      } else {
        response = await staffAPI.create(formData)
        if (response.success) {
          setSuccess('Staff added successfully!')
          // Reset form after successful creation
          setFormData({
            name: '',
            designation: '',
            mobile: '',
            isActive: true
          })
        } else {
          setError(response.message || 'Failed to add staff')
        }
      }

      if (response.success) {
        setTimeout(() => {
          navigate('/admin/staff')
        }, 1500)
      }
    } catch (err) {
      setError('Error saving staff: ' + err.message)
      console.error('Error:', err)
    } finally {
      setSubmitting(false)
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
      <div className="mb-4">
        <button 
          className="btn btn-outline-secondary" 
          onClick={() => navigate('/admin/staff')}
        >
          ← Back to Staff
        </button>
      </div>

      <div className="row">
        <div className="col-lg-6 mx-auto">
          <div className="card shadow-sm border-0">
            <div className="card-header bg-primary text-white fw-bold">
              {isEditing ? '✏️ Edit Staff' : '➕ Add New Staff'}
            </div>
            <div className="card-body p-5">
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

              <form onSubmit={handleSubmit}>
                {/* Name */}
                <div className="mb-3">
                  <label className="form-label fw-600">Full Name <span className="text-danger">*</span></label>
                  <input
                    type="text"
                    className="form-control"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Enter staff name"
                    required
                  />
                </div>

                {/* Email */}
                <div className="mb-3">
                  <label className="form-label fw-600">Email</label>
                  <input
                    type="email"
                    className="form-control"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="Enter email address"
                  />
                </div>

                {/* Designation */}
                <div className="mb-3">
                  <label className="form-label fw-600">Designation</label>
                  <input
                    type="text"
                    className="form-control"
                    name="designation"
                    value={formData.designation}
                    onChange={handleChange}
                    placeholder="e.g., Technician, Manager, etc."
                  />
                </div>

                {/* Mobile */}
                <div className="mb-3">
                  <label className="form-label fw-600">Mobile Number</label>
                  <input
                    type="tel"
                    className="form-control"
                    name="mobile"
                    value={formData.mobile}
                    onChange={handleChange}
                    placeholder="Enter mobile number"
                  />
                </div>

                {/* Active Status */}
                <div className="mb-4">
                  <div className="form-check">
                    <input
                      className="form-check-input"
                      type="checkbox"
                      name="isActive"
                      id="isActive"
                      checked={formData.isActive}
                      onChange={handleChange}
                    />
                    <label className="form-check-label" htmlFor="isActive">
                      Staff is Active
                    </label>
                  </div>
                </div>

                {/* Submit Buttons */}
                <div className="row g-2">
                  <div className="col-6">
                    <button
                      type="button"
                      className="btn btn-outline-secondary w-100 fw-600"
                      onClick={() => navigate('/admin/staff')}
                    >
                      Cancel
                    </button>
                  </div>
                  <div className="col-6">
                    <button
                      type="submit"
                      className="btn btn-primary w-100 fw-600"
                      disabled={submitting}
                    >
                      {submitting ? 'Saving...' : isEditing ? 'Update Staff' : 'Add Staff'}
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

export default StaffForm
