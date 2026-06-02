import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../Context/AuthContext'
import { serviceRequestAPI, statusAPI } from '../utils/api'

function AddRequest() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const [statusId, setStatusId] = useState(null)
  const [formData, setFormData] = useState({
    title: '',
    description: ''
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(false)

  // Fetch pending status on component mount
  useEffect(() => {
    const fetchStatus = async () => {
      try {
        const response = await statusAPI.getAll()
        
        console.log('Full Status response:', response)
        
        let statuses = []
        
        // Handle different response formats
        if (response.success && response.data) {
          statuses = response.data
        } else if (Array.isArray(response)) {
          statuses = response
        } else if (response.data && Array.isArray(response.data)) {
          statuses = response.data
        }
        
        console.log('Extracted statuses array:', statuses)
        console.log('Status count:', statuses.length)
        
        if (statuses.length === 0) {
          setError('No statuses available in the system. Contact admin.')
          return
        }
        
        // Log each status to see the structure
        statuses.forEach((s, idx) => {
          console.log(`Status ${idx}:`, { id: s._id, name: s.name, systemName: s.systemName })
        })
        
        // Find "Pending" status
        const pendingStatus = statuses.find(s => 
          s.name?.toLowerCase().includes('pending') || 
          s.systemName?.toLowerCase().includes('pending')
        )
        
        if (pendingStatus) {
          setStatusId(pendingStatus._id)
          console.log('✓ Found pending status ID:', pendingStatus._id)
        } else {
          // Fallback to first status
          setStatusId(statuses[0]._id)
          console.log('✓ Using first status ID:', statuses[0]._id, 'Name:', statuses[0].name)
        }
      } catch (err) {
        console.error('Error fetching status:', err)
        setError('Failed to load statuses. Make sure you are logged in.')
      }
    }
    
    if (user?.id) {
      fetchStatus()
    }
  }, [user?.id])

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
    setError(null)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!user?.id) {
      setError('User not authenticated. Please login again.')
      return
    }

    if (!statusId) {
      setError('System statuses not loaded. Check browser console and refresh.')
      return
    }

    setLoading(true)
    setError(null)
    
    try {
      const requestData = {
        title: formData.title,
        description: formData.description,
        statusId: statusId,
        userId: user.id
      }
      
      console.log('Creating request with data:', requestData)
      const response = await serviceRequestAPI.create(requestData)
      console.log('Create response:', response)
      
      if (response.success) {
        setSuccess(true)
        setFormData({ title: '', description: '' })
        alert('Request Submitted Successfully')
        setTimeout(() => navigate('/dashboard'), 1500)
      } else {
        const errorMessage = response.message || response.error || 'Failed to create request'
        setError(errorMessage)
        console.error('Failed to create request:', response)
      }
    } catch (err) {
      const errorMessage = err.message || 'Error submitting request'
      setError(errorMessage)
      console.error('Submit error:', err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <h3>Raise Service Request</h3>

      {error && (
        <div className="alert alert-danger alert-dismissible fade show" role="alert">
          <strong>Error:</strong> {error}
          <br/>
          <small className="text-muted">Check browser console for more details</small>
          <button type="button" className="btn-close" onClick={() => setError(null)}></button>
        </div>
      )}

      {success && (
        <div className="alert alert-success alert-dismissible fade show" role="alert">
          Request submitted successfully!
          <button type="button" className="btn-close" onClick={() => setSuccess(false)}></button>
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <input
          name="title"
          value={formData.title}
          onChange={handleChange}
          className="form-control mb-2"
          placeholder="Request Title"
          required
          disabled={loading}
        />

        <textarea
          name="description"
          value={formData.description}
          onChange={handleChange}
          className="form-control mb-2"
          placeholder="Description"
          required
          disabled={loading}
        />

        <button className="btn btn-primary" disabled={loading || !statusId}>
          {loading ? 'Submitting...' : 'Submit'}
        </button>
      </form>
    </>
  )
}

export default AddRequest
