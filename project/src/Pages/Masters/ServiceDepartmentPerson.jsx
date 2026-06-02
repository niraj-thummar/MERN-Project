import { useState, useEffect } from 'react'
import { useAuth } from '../../Context/AuthContext'
import { deptPersonAPI, serviceDeptAPI, staffAPI } from '../../utils/api'

function ServiceDepartmentPerson() {
  const { user } = useAuth()
  const [deptPersons, setDeptPersons] = useState([])
  const [departments, setDepartments] = useState([])
  const [staffList, setStaffList] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [showForm, setShowForm] = useState(false)
  
  const [formData, setFormData] = useState({
    serviceDeptId: '',
    staffId: '',
    fromDate: '',
    toDate: '',
    description: '',
    isHODStaff: false
  })

  // Fetch all data
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true)
        
        // Fetch department persons
        const deptPersonResponse = await deptPersonAPI.getAll()
        
        if (deptPersonResponse.success) {
          console.log('DeptPersons Response:', deptPersonResponse.data)
          setDeptPersons(deptPersonResponse.data || [])
        }
        
        // Fetch departments
        const deptsResponse = await serviceDeptAPI.getAll()
        if (deptsResponse.success) {
          setDepartments(deptsResponse.data || [])
        }

        // Fetch staff
        const staffResponse = await staffAPI.getAll()
        if (staffResponse.success) {
          setStaffList(staffResponse.data || [])
        }
        
        setError(null)
      } catch (err) {
        console.error('Fetch error:', err)
        setError('Failed to load data')
      } finally {
        setLoading(false)
      }
    }
    
    fetchData()
  }, [])

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!formData.serviceDeptId || !formData.staffId || !formData.fromDate) {
      setError('Please fill all required fields')
      return
    }

    try {
      const response = await deptPersonAPI.create(formData)
      
      if (response.success) {
        // Fetch fresh data to ensure proper population
        const deptPersonResponse = await deptPersonAPI.getAll()
        if (deptPersonResponse.success) {
          setDeptPersons(deptPersonResponse.data || [])
        }
        
        setFormData({
          serviceDeptId: '',
          staffId: '',
          fromDate: '',
          toDate: '',
          description: '',
          isHODStaff: false
        })
        setShowForm(false)
        alert('Department Person added successfully!')
      } else {
        setError(response.message || 'Failed to add department person')
      }
    } catch (err) {
      console.error('Submit error:', err)
      setError(err.message || 'Error adding department person')
    }
  }

  const getDeptName = (deptId) => {
    const dept = departments.find(d => d._id === deptId)
    return dept?.serviceDeptName || dept?.name || 'N/A'
  }

  const getStaffName = (dp) => {
    console.log('getStaffName - staffId:', dp?.staffId, 'staffName:', dp?.staffName)
    
    // Try multiple sources in order of preference
    // 1. Staff name field (stored in backend)
    if (dp?.staffName && typeof dp.staffName === 'string' && dp.staffName.trim()) {
      return dp.staffName
    }
    // 2. Staff name field (from Staff collection)
    if (dp?.staffId?.name && typeof dp.staffId.name === 'string' && dp.staffId.name.trim()) {
      return dp.staffId.name
    }
    // 3. User name linked to staff
    if (dp?.staffId?.userId?.name && typeof dp.staffId.userId.name === 'string' && dp.staffId.userId.name.trim()) {
      return dp.staffId.userId.name
    }
    // 4. Fallback
    console.log('No name found for:', dp)
    return 'N/A'
  }

  const getStaffDesignation = (dp) => {
    if (!dp?.staffId) return '-'
    return dp.staffId.designation || '-'
  }

  if (loading) {
    return (
      <div className="text-center py-4">
        <div className="spinner-border" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
        <p className="mt-2">Loading department persons...</p>
      </div>
    )
  }

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h3>Service Department Person Master</h3>
        {user?.role === 'ADMIN' && (
          <button 
            className="btn btn-primary"
            onClick={() => setShowForm(!showForm)}
          >
            {showForm ? 'Cancel' : '+ Add Department Person'}
          </button>
        )}
      </div>

      {error && (
        <div className="alert alert-danger alert-dismissible fade show" role="alert">
          {error}
          <button type="button" className="btn-close" onClick={() => setError(null)}></button>
        </div>
      )}

      {showForm && (
        <div className="card mb-4 p-4">
          <h5 className="mb-3">Add New Department Person</h5>
          <form onSubmit={handleSubmit}>
            <div className="row">
              <div className="col-md-6 mb-3">
                <label className="form-label">Department <span className="text-danger">*</span></label>
                <select 
                  name="serviceDeptId"
                  value={formData.serviceDeptId}
                  onChange={handleInputChange}
                  className="form-control"
                  required
                >
                  <option value="">Select Department</option>
                  {departments.map(dept => (
                    <option key={dept._id} value={dept._id}>
                      {dept.serviceDeptName || dept.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="col-md-6 mb-3">
                <label className="form-label">Staff/Person <span className="text-danger">*</span></label>
                <select 
                  name="staffId"
                  value={formData.staffId}
                  onChange={handleInputChange}
                  className="form-control"
                  required
                >
                  <option value="">Select Staff</option>
                  {staffList.map(s => (
                    <option key={s._id} value={s._id}>
                      {s.userId?.name || s.name || 'Unknown'} - {s.designation || 'N/A'}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="row">
              <div className="col-md-6 mb-3">
                <label className="form-label">From Date <span className="text-danger">*</span></label>
                <input 
                  type="date"
                  name="fromDate"
                  value={formData.fromDate}
                  onChange={handleInputChange}
                  className="form-control"
                  required
                />
              </div>

              <div className="col-md-6 mb-3">
                <label className="form-label">To Date</label>
                <input 
                  type="date"
                  name="toDate"
                  value={formData.toDate}
                  onChange={handleInputChange}
                  className="form-control"
                />
              </div>
            </div>

            <div className="mb-3">
              <label className="form-label">Description</label>
              <textarea 
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                className="form-control"
                rows="3"
                maxLength="250"
              />
            </div>

            <div className="mb-3 form-check">
              <input 
                type="checkbox"
                name="isHODStaff"
                checked={formData.isHODStaff}
                onChange={handleInputChange}
                className="form-check-input"
                id="isHODStaff"
              />
              <label className="form-check-label" htmlFor="isHODStaff">
                Is HOD Staff
              </label>
            </div>

            <button type="submit" className="btn btn-success">
              Add Department Person
            </button>
          </form>
        </div>
      )}

      {deptPersons.length === 0 ? (
        <div className="alert alert-info">
          No department persons found. {user?.role === 'ADMIN' && 'Click "Add Department Person" to add one.'}
        </div>
      ) : (
        <>
          <div className="table-responsive">
            <table className="table table-bordered table-hover table-sm">
              <thead className="table-light">
                <tr>
                  <th style={{width: '5%'}}>ID</th>
                  <th style={{width: '20%'}}>Department</th>
                  <th style={{width: '25%'}}>Staff Name</th>
                  <th style={{width: '12%'}}>From Date</th>
                  <th style={{width: '12%'}}>To Date</th>
                  <th style={{width: '8%'}}>HOD</th>
                  <th style={{width: '18%'}}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {deptPersons.map((dp, idx) => {
                  return (
                    <tr key={dp._id}>
                      <td className="fw-bold">{idx + 1}</td>
                      <td>{getDeptName(dp.serviceDeptId)}</td>
                      <td>
                        <div className="fw-bold">{getStaffName(dp)}</div>
                        <small className="text-muted">{getStaffDesignation(dp)}</small>
                      </td>
                  <td>{dp.fromDate ? new Date(dp.fromDate).toLocaleDateString() : '-'}</td>
                  <td>
                    {dp.toDate ? (
                      new Date(dp.toDate).toLocaleDateString()
                    ) : (
                      <span className="badge bg-success">Active</span>
                    )}
                  </td>
                  <td className="text-center">
                    {dp.isHODStaff ? (
                      <span className="badge bg-success">✓ Yes</span>
                    ) : (
                      <span className="badge bg-secondary">No</span>
                    )}
                  </td>
                  <td>
                    <button className="btn btn-sm btn-warning me-1">Edit</button>
                    <button className="btn btn-sm btn-danger">Delete</button>
                  </td>
                </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}
    </>
  )
}

export default ServiceDepartmentPerson
