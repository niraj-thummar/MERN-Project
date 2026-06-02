# Common Implementation Examples

## 1. How to Add a New Route for a Role

### Example: Add "My Profile" page for User role

**Step 1: Create the page component**
```jsx
// src/Pages/User/MyProfile.jsx
import { useAuth } from '../../Context/AuthContext'

function MyProfile() {
  const { user } = useAuth()

  return (
    <>
      <h2 className="mb-4 fw-bold">My Profile</h2>

      <div className="card shadow-sm border-0">
        <div className="card-body">
          <p><strong>Username:</strong> {user.username}</p>
          <p><strong>Role:</strong> {user.role}</p>
          <p><strong>Email:</strong> {user.username}@company.com</p>
        </div>
      </div>
    </>
  )
}

export default MyProfile
```

**Step 2: Add import in main.jsx**
```jsx
import MyProfile from './Pages/User/MyProfile'
```

**Step 3: Add route in main.jsx**
```jsx
// Inside User routes section
<Route path="profile" element={<MyProfile />} />
```

**Step 4: Add navigation link in UserLayout.jsx**
```jsx
<li className="nav-item">
  <Link className="nav-link" to="/user/profile">
    My Profile
  </Link>
</li>
```

---

## 2. How to Use Authentication Context

```jsx
import { useAuth } from '../Context/AuthContext'

function MyComponent() {
  const { user, isAuthenticated, login, logout } = useAuth()

  // Access user info
  console.log(user.username)  // Current logged-in username
  console.log(user.role)      // Current logged-in role
  console.log(isAuthenticated) // true/false

  // Trigger logout
  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  // Check if user has specific role
  if (user.role === 'admin') {
    return <div>Admin content</div>
  }

  return <div>Content for {user.role}</div>
}
```

---

## 3. Creating a Role-Specific Page

### Template for a new page:

```jsx
// src/Pages/Technician/TrackProgress.jsx
import { useState } from 'react'
import { useAuth } from '../../Context/AuthContext'

function TrackProgress() {
  const { user } = useAuth()
  const [data, setData] = useState([])

  return (
    <>
      <h2 className="mb-4 fw-bold">Track Progress</h2>

      <div className="row mb-4">
        <div className="col-md-4">
          <div className="card shadow-sm border-0">
            <div className="card-body text-center">
              <h6 className="text-muted mb-2">Metric 1</h6>
              <h3 className="text-primary">0</h3>
            </div>
          </div>
        </div>
      </div>

      <div className="card shadow-sm border-0">
        <div className="card-header bg-primary text-white fw-bold">
          Data Table
        </div>
        <div className="card-body">
          <table className="table table-bordered">
            <thead className="table-dark">
              <tr>
                <th>Column 1</th>
                <th>Column 2</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Data</td>
                <td>Data</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </>
  )
}

export default TrackProgress
```

---

## 4. Form Implementation with Validation

```jsx
// src/Pages/User/AddRequest.jsx (example)
import { useState } from 'react'

function AddRequestForm() {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    department: '',
    priority: 'Medium'
  })

  const [errors, setErrors] = useState({})

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const validateForm = () => {
    const newErrors = {}
    
    if (!formData.title.trim()) {
      newErrors.title = 'Title is required'
    }
    
    if (!formData.description.trim()) {
      newErrors.description = 'Description is required'
    }
    
    if (!formData.department) {
      newErrors.department = 'Department is required'
    }
    
    return newErrors
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    
    const newErrors = validateForm()
    
    if (Object.keys(newErrors).length === 0) {
      // Form is valid - submit
      console.log('Submitting:', formData)
      // TODO: Add API call here
      alert('Request submitted successfully!')
    } else {
      // Form has errors
      setErrors(newErrors)
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <div className="mb-3">
        <label htmlFor="title" className="form-label fw-bold">
          Title *
        </label>
        <input
          type="text"
          className={`form-control ${errors.title ? 'is-invalid' : ''}`}
          id="title"
          name="title"
          value={formData.title}
          onChange={handleChange}
        />
        {errors.title && <div className="invalid-feedback d-block">{errors.title}</div>}
      </div>

      <div className="mb-3">
        <label htmlFor="description" className="form-label fw-bold">
          Description *
        </label>
        <textarea
          className={`form-control ${errors.description ? 'is-invalid' : ''}`}
          id="description"
          name="description"
          value={formData.description}
          onChange={handleChange}
          rows="4"
        ></textarea>
        {errors.description && <div className="invalid-feedback d-block">{errors.description}</div>}
      </div>

      <button type="submit" className="btn btn-primary">
        Submit
      </button>
    </form>
  )
}

export default AddRequestForm
```

---

## 5. Protected Route Usage in Layout

```jsx
// How ProtectedRoute works
import { Navigate } from 'react-router-dom'
import { useAuth } from '../Context/AuthContext'

export function ProtectedRoute({ children, requiredRole }) {
  const { isAuthenticated, user } = useAuth()

  // Step 1: Check if authenticated
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  // Step 2: Check if role matches
  if (requiredRole && user.role !== requiredRole) {
    return <Navigate to="/unauthorized" replace />
  }

  // Step 3: Allow access
  return children
}

// Usage in main.jsx
<Route
  path="/admin/*"
  element={
    <ProtectedRoute requiredRole="admin">
      <AdminLayout>
        {/* Admin pages go here */}
      </AdminLayout>
    </ProtectedRoute>
  }
/>
```

---

## 6. Creating a Data Table with Actions

```jsx
import { useState } from 'react'

function RequestsTable({ requests }) {
  const [selectedRequest, setSelectedRequest] = useState(null)

  const handleEdit = (id) => {
    console.log('Edit request:', id)
    // TODO: Navigate to edit page or open modal
  }

  const handleDelete = (id) => {
    if (window.confirm('Are you sure?')) {
      console.log('Delete request:', id)
      // TODO: Call API to delete
    }
  }

  const getStatusBadge = (status) => {
    const badgeClass = {
      'Pending': 'bg-warning',
      'In Progress': 'bg-info',
      'Completed': 'bg-success',
      'Rejected': 'bg-danger'
    }
    
    return <span className={`badge ${badgeClass[status]}`}>{status}</span>
  }

  return (
    <div className="card shadow-sm border-0">
      <div className="card-header bg-primary text-white fw-bold">
        Requests
      </div>
      <div className="card-body">
        <table className="table table-bordered table-hover">
          <thead className="table-dark">
            <tr>
              <th>ID</th>
              <th>Title</th>
              <th>Status</th>
              <th>Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {requests.map(request => (
              <tr key={request.id}>
                <td>#{String(request.id).padStart(4, '0')}</td>
                <td>{request.title}</td>
                <td>{getStatusBadge(request.status)}</td>
                <td>{request.date}</td>
                <td>
                  <button
                    className="btn btn-sm btn-outline-primary me-2"
                    onClick={() => handleEdit(request.id)}
                  >
                    Edit
                  </button>
                  <button
                    className="btn btn-sm btn-outline-danger"
                    onClick={() => handleDelete(request.id)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default RequestsTable
```

---

## 7. Dashboard Statistics Card

```jsx
function StatsCard({ title, value, bgColor, icon }) {
  return (
    <div className="col-md-6 col-lg-3 mb-3">
      <div className="card shadow-sm border-0">
        <div className="card-body text-center">
          {icon && <div className="fs-1 mb-2">{icon}</div>}
          <h6 className="text-muted mb-2">{title}</h6>
          <h3 className={`text-${bgColor}`}>{value}</h3>
        </div>
      </div>
    </div>
  )
}

// Usage:
<div className="row mb-4">
  <StatsCard title="Total" value={45} bgColor="primary" icon="📊" />
  <StatsCard title="Pending" value={12} bgColor="warning" icon="⏳" />
  <StatsCard title="Completed" value={28} bgColor="success" icon="✓" />
  <StatsCard title="Failed" value={5} bgColor="danger" icon="✗" />
</div>
```

---

## 8. Modal/Confirm Dialog

```jsx
import { useState } from 'react'

function ApprovalDialog({ request, onApprove, onReject }) {
  const [loading, setLoading] = useState(false)
  const [remarks, setRemarks] = useState('')

  const handleApprove = async () => {
    setLoading(true)
    try {
      // TODO: Call API to approve
      onApprove(request.id, remarks)
    } finally {
      setLoading(false)
    }
  }

  const handleReject = async () => {
    setLoading(true)
    try {
      // TODO: Call API to reject
      onReject(request.id, remarks)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
      <div className="modal-dialog">
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="modal-title">Approve/Reject Request</h5>
          </div>
          <div className="modal-body">
            <p><strong>Request:</strong> {request.title}</p>
            <textarea
              className="form-control"
              placeholder="Add remarks..."
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              rows="3"
            ></textarea>
          </div>
          <div className="modal-footer">
            <button className="btn btn-secondary" disabled={loading}>
              Close
            </button>
            <button
              className="btn btn-danger"
              onClick={handleReject}
              disabled={loading}
            >
              Reject
            </button>
            <button
              className="btn btn-success"
              onClick={handleApprove}
              disabled={loading}
            >
              {loading ? 'Processing...' : 'Approve'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ApprovalDialog
```

---

## 9. API Service Layer (For Backend Integration)

```jsx
// src/services/api.js
const API_BASE_URL = 'http://localhost:3000/api'

// Authentication
export async function loginAPI(username, password, role) {
  const response = await fetch(`${API_BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password, role })
  })
  return response.json()
}

// Requests
export async function getRequests(role) {
  const response = await fetch(`${API_BASE_URL}/requests?role=${role}`, {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
  })
  return response.json()
}

export async function createRequest(data) {
  const response = await fetch(`${API_BASE_URL}/requests`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${localStorage.getItem('token')}`
    },
    body: JSON.stringify(data)
  })
  return response.json()
}

export async function updateRequest(id, data) {
  const response = await fetch(`${API_BASE_URL}/requests/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${localStorage.getItem('token')}`
    },
    body: JSON.stringify(data)
  })
  return response.json()
}

// Usage in component:
import { getRequests } from '../services/api'

function MyComponent() {
  const [requests, setRequests] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getRequests('user')
      .then(data => setRequests(data))
      .catch(error => console.error(error))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <div>Loading...</div>
  return <RequestsTable requests={requests} />
}
```

---

## 10. Adding Loading and Error States

```jsx
import { useState, useEffect } from 'react'

function DataComponent() {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      setLoading(true)
      setError(null)
      // TODO: Replace with actual API call
      const response = await new Promise(resolve => 
        setTimeout(() => resolve([{ id: 1, name: 'Item' }]), 1000)
      )
      setData(response)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="alert alert-danger" role="alert">
        <h4 className="alert-heading">Error!</h4>
        <p>{error}</p>
        <button className="btn btn-primary" onClick={fetchData}>
          Try Again
        </button>
      </div>
    )
  }

  if (data.length === 0) {
    return (
      <div className="alert alert-info">
        No data available
      </div>
    )
  }

  return (
    <table className="table">
      <tbody>
        {data.map(item => (
          <tr key={item.id}>
            <td>{item.name}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

export default DataComponent
```

---

## Quick Reference: Common Bootstrap Classes

```jsx
// Grid
<div className="container">        // 1140px max width
<div className="container-fluid">  // 100% width
<div className="row">              // Horizontal flex container
<div className="col-md-6">         // 50% on medium+ screens
<div className="col-lg-3">         // 25% on large+ screens

// Text
<h1 className="fw-bold">           // Bold
<h1 className="text-muted">        // Gray
<h1 className="text-primary">      // Blue
<h1 className="text-center">       // Centered

// Cards
<div className="card shadow-sm border-0">  // Card with shadow
<div className="card-header bg-primary">   // Header with color
<div className="card-body">                // Body content

// Tables
<table className="table table-bordered table-hover">
<thead className="table-dark">
<tbody>

// Badges
<span className="badge bg-success">Completed</span>
<span className="badge bg-warning">Pending</span>
<span className="badge bg-danger">Failed</span>

// Buttons
<button className="btn btn-primary">Primary</button>
<button className="btn btn-outline-primary">Outline</button>
<button className="btn btn-sm">Small</button>

// Forms
<input className="form-control">
<select className="form-select">
<textarea className="form-control">
<div className="form-label">Label</div>

// Spacing (m=margin, p=padding, t/b/s/e=top/bottom/start/end)
<div className="mt-3 mb-4 p-2">   // margin-top, margin-bottom, padding
<div className="ms-auto me-2">    // margin-start, margin-end

// Display/Flex
<div className="d-flex justify-content-between align-items-center">
<div className="flex-grow-1">      // Grow to fill space
<div className="float-end">        // Float right
```

These examples provide templates for most common tasks in the application!
