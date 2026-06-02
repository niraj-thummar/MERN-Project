import { useState, useEffect } from 'react'
import { useAuth } from '../Context/AuthContext'
import { useNavigate } from 'react-router-dom'
import { userAPI } from '../utils/api'

function UserProfile() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [isEditing, setIsEditing] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    email: ''
  })

  useEffect(() => {
    fetchProfile()
  }, [])

  const fetchProfile = async () => {
    try {
      setLoading(true)
      const response = await userAPI.getProfile()
      
      if (response.success) {
        setProfile(response.data)
        setFormData({
          name: response.data.name,
          email: response.data.email
        })
      } else {
        setError(response.message || 'Failed to load profile')
      }
    } catch (err) {
      console.error('Profile fetch error:', err)
      setError('Error loading profile')
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData({
      ...formData,
      [name]: value
    })
  }

  const handleUpdate = async (e) => {
    e.preventDefault()
    
    try {
      const response = await userAPI.updateProfile(formData)
      
      if (response.success) {
        setProfile(response.data)
        setIsEditing(false)
        alert('Profile updated successfully!')
      } else {
        setError(response.message || 'Failed to update profile')
      }
    } catch (err) {
      console.error('Update error:', err)
      setError('Error updating profile')
    }
  }

  const getDashboardLink = () => {
    switch(user?.role) {
      case 'ADMIN': return '/admin/dashboard'
      case 'HOD': return '/hod/dashboard'
      case 'TECHNICIAN': return '/technician/dashboard'
      default: return '/user/dashboard'
    }
  }

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center min-vh-100">
        <div className="text-center">
          <div className="spinner-border text-primary mb-3" role="status" style={{width: '3rem', height: '3rem'}}>
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="text-muted fw-500">Loading your profile...</p>
        </div>
      </div>
    )
  }

  const getRoleBadgeColor = () => {
    switch(profile?.role) {
      case 'ADMIN': return 'danger'
      case 'HOD': return 'warning'
      case 'TECHNICIAN': return 'info'
      default: return 'primary'
    }
  }


  return (
    <div style={{minHeight: '100vh', backgroundColor: '#f8f9fa', paddingTop: '30px', paddingBottom: '30px'}}>
      <div className="container">
        {/* Back Button */}
        <div className="mb-4">
          <button 
            className="btn btn-outline-secondary"
            onClick={() => navigate(getDashboardLink())}
            style={{borderRadius: '6px'}}
          >
            ← Back to Dashboard
          </button>
        </div>

        <div className="row">
          <div className="col-lg-8 mx-auto">
            {error && (
              <div className="alert alert-danger alert-dismissible fade show mb-4" role="alert">
                <strong>Error:</strong> {error}
                <button type="button" className="btn-close" onClick={() => setError(null)}></button>
              </div>
            )}

            {profile && (
              <>
                {!isEditing ? (
                  // View Mode
                  <div>
                    {/* Profile Avatar Section */}
                    <div className="text-center mb-5">
                      <div 
                        style={{
                          width: '120px',
                          height: '120px',
                          borderRadius: '50%',
                          backgroundColor: '#667eea',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          margin: '0 auto 20px',
                          color: 'white',
                          fontSize: '48px',
                          fontWeight: 'bold',
                          boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)'
                        }}
                      >
                        {profile.name?.charAt(0).toUpperCase()}
                      </div>
                      <h2 className="fw-bold mb-0" style={{fontSize: '1.8rem'}}>
                        {profile.name}
                      </h2>
                      <p className="text-muted small mt-2">
                        {profile.email}
                      </p>
                    </div>

                    {/* Profile Header Card */}
                    <div 
                      className="card mb-4 border-0 shadow-sm"
                      style={{borderRadius: '8px'}}
                    >
                      <div className="card-body p-5">
                        <h5 className="fw-bold mb-3">Profile Information</h5>
                        <div className="row">
                          <div className="col-md-6">
                            <small className="text-muted">Name</small>
                            <p className="fw-600">{profile.name}</p>
                          </div>
                          <div className="col-md-6">
                            <small className="text-muted">Email</small>
                            <p className="fw-600">{profile.email}</p>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Details Cards */}
                    <div className="row g-3 mb-4">
                      {/* Role Card */}
                      <div className="col-md-6">
                        <div className="card border-0 shadow-sm h-100" style={{borderRadius: '8px'}}>
                          <div className="card-body p-4">
                            <p className="text-muted mb-2 small fw-600">Role</p>
                            <span className={`badge bg-${getRoleBadgeColor()}`} style={{fontSize: '0.9rem', padding: '6px 12px'}}>
                              {profile.role === 'REQUESTOR' ? 'User' : profile.role}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Member Since Card */}
                      <div className="col-md-6">
                        <div className="card border-0 shadow-sm h-100" style={{borderRadius: '8px'}}>
                          <div className="card-body p-4">
                            <p className="text-muted mb-2 small fw-600">Member Since</p>
                            <p className="mb-0 fw-600">
                              {new Date(profile.createdAt).toLocaleDateString('en-US', {
                                year: 'numeric',
                                month: 'short',
                                day: 'numeric'
                              })}
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Last Updated Card */}
                      <div className="col-md-6">
                        <div className="card border-0 shadow-sm h-100" style={{borderRadius: '8px'}}>
                          <div className="card-body p-4">
                            <p className="text-muted mb-2 small fw-600">Last Updated</p>
                            <p className="mb-0 fw-600">
                              {new Date(profile.updatedAt).toLocaleDateString('en-US', {
                                year: 'numeric',
                                month: 'short',
                                day: 'numeric'
                              })}
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Account Status Card */}
                      <div className="col-md-6">
                        <div className="card border-0 shadow-sm h-100" style={{borderRadius: '8px'}}>
                          <div className="card-body p-4">
                            <p className="text-muted mb-2 small fw-600">Account Status</p>
                            <span className="badge bg-success" style={{fontSize: '0.9rem', padding: '6px 12px'}}>
                              Active
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Edit Button */}
                    <div className="d-grid">
                      <button 
                        className="btn btn-primary fw-600 py-2"
                        onClick={() => setIsEditing(true)}
                        style={{borderRadius: '6px'}}
                      >
                        Edit Profile
                      </button>
                    </div>
                  </div>
                ) : (
                  // Edit Mode
                  <div className="card border-0 shadow-sm p-4" style={{borderRadius: '8px'}}>
                    <h2 className="mb-4 fw-bold" style={{fontSize: '1.5rem'}}>
                      Edit Profile
                    </h2>

                    <form onSubmit={handleUpdate}>
                      {/* Name Input */}
                      <div className="mb-3">
                        <label className="form-label fw-600 mb-2">Full Name</label>
                        <input
                          type="text"
                          className="form-control"
                          name="name"
                          value={formData.name}
                          onChange={handleInputChange}
                          required
                          style={{borderRadius: '6px'}}
                        />
                      </div>

                      {/* Email Input */}
                      <div className="mb-4">
                        <label className="form-label fw-600 mb-2">Email Address</label>
                        <input
                          type="email"
                          className="form-control"
                          name="email"
                          value={formData.email}
                          onChange={handleInputChange}
                          required
                          style={{borderRadius: '6px'}}
                        />
                      </div>

                      {/* Action Buttons */}
                      <div className="row g-2">
                        <div className="col-sm-6">
                          <button 
                            type="button"
                            className="btn btn-outline-secondary w-100 fw-600"
                            onClick={() => {
                              setIsEditing(false)
                              setFormData({
                                name: profile.name,
                                email: profile.email
                              })
                            }}
                            style={{borderRadius: '6px'}}
                          >
                            Cancel
                          </button>
                        </div>
                        <div className="col-sm-6">
                          <button 
                            type="submit"
                            className="btn btn-primary w-100 fw-600"
                            style={{borderRadius: '6px'}}
                          >
                            Save Changes
                          </button>
                        </div>
                      </div>
                    </form>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default UserProfile

