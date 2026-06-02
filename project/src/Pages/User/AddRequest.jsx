import { useState, useEffect } from 'react'
import { useAuth } from '../../Context/AuthContext'

function AddRequest() {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    priorityLevel: 'Medium'
  })

  const [statuses, setStatuses] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const { user } = useAuth()

  // Fetch statuses on component mount
  useEffect(() => {
    const fetchStatuses = async () => {
      try {
        const token = localStorage.getItem('token')
        const response = await fetch(`${import.meta.env.VITE_API_URL}/status`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        })
        const data = await response.json()
        if (data.success && data.data) {
          setStatuses(data.data)
        } else if (Array.isArray(data)) {
          setStatuses(data)
        }
      } catch (err) {
        console.error('Error fetching statuses:', err)
      }
    }

    fetchStatuses()
  }, [])

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    setLoading(true)

    // Validation
    if (!formData.title || !formData.description) {
      setError('Please fill in all required fields')
      setLoading(false)
      return
    }

    try {
      const token = localStorage.getItem('token')
      
      // Get the first status (Open status)
      const openStatus = statuses.find(s => s.systemName === 'OPEN') || statuses[0]
      
      if (!openStatus) {
        setError('Status not available. Please try again.')
        setLoading(false)
        return
      }

      const response = await fetch(`${import.meta.env.VITE_API_URL}/service-requests`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          title: formData.title,
          description: formData.description,
          priorityLevel: formData.priorityLevel,
          statusId: openStatus._id,
          serviceRequestTypeId: null // Can be added later with more fields
        })
      })

      const data = await response.json()

      if (data.success) {
        setSuccess('Request submitted successfully!')
        setFormData({
          title: '',
          description: '',
          priorityLevel: 'Medium'
        })
        // Clear success message after 3 seconds
        setTimeout(() => setSuccess(''), 3000)
      } else {
        setError(data.message || 'Failed to submit request. Please try again.')
      }
    } catch (err) {
      setError(err.message || 'An error occurred. Please try again.')
      console.error('Error submitting request:', err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <h2 className="mb-4 fw-bold">Add Service Request</h2>

      <div className="row">
        <div className="col-lg-8">
          <div className="card shadow-sm border-0">
            <div className="card-body">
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
                <div className="mb-3">
                  <label htmlFor="title" className="form-label fw-bold">
                    Request Title <span className="text-danger">*</span>
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    id="title"
                    name="title"
                    value={formData.title}
                    onChange={handleChange}
                    placeholder="e.g., Computer Issue"
                    disabled={loading}
                    required
                  />
                </div>

                <div className="mb-3">
                  <label htmlFor="description" className="form-label fw-bold">
                    Description <span className="text-danger">*</span>
                  </label>
                  <textarea
                    className="form-control"
                    id="description"
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    rows="4"
                    placeholder="Describe your request in detail..."
                    disabled={loading}
                    required
                  ></textarea>
                </div>

                <div className="mb-4">
                  <label htmlFor="priorityLevel" className="form-label fw-bold">
                    Priority <span className="text-danger">*</span>
                  </label>
                  <select
                    className="form-select"
                    id="priorityLevel"
                    name="priorityLevel"
                    value={formData.priorityLevel}
                    onChange={handleChange}
                    disabled={loading}
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                  </select>
                </div>

                <div className="d-flex gap-2">
                  <button 
                    type="submit" 
                    className="btn btn-primary"
                    disabled={loading}
                  >
                    {loading ? 'Submitting...' : 'Submit Request'}
                  </button>
                  <button 
                    type="reset" 
                    className="btn btn-outline-secondary"
                    disabled={loading}
                  >
                    Clear Form
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>

        <div className="col-lg-4">
          <div className="card shadow-sm border-0 bg-light">
            <div className="card-body">
              <h5 className="card-title fw-bold mb-3">Form Instructions</h5>
              <ul className="list-unstyled">
                <li className="mb-2">✓ Fill in all required fields marked with <span className="text-danger">*</span></li>
                <li className="mb-2">✓ Provide detailed description for quick resolution</li>
                <li className="mb-2">✓ Set priority based on urgency</li>
                <li className="mb-2"><strong>Submitted by:</strong> {user?.username || 'User'}</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

export default AddRequest

