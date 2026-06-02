import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../Context/AuthContext'

function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState('user')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    if (!email || !password) {
      setError('Please enter email and password')
      setLoading(false)
      return
    }

    try {
      const success = await login(email, password, role)

      if (success) {
        const roleRoutes = {
          admin: '/admin/dashboard',
          hod: '/hod/dashboard',
          technician: '/technician/dashboard',
          user: '/user/dashboard'
        }
        navigate(roleRoutes[role])
      } else {
        setError('Invalid email, password, or role')
      }
    } catch (err) {
      setError(err.message || 'Login failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center bg-light">
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-md-5">
            <div className="card shadow-lg border-0">
              <div className="card-body p-5">
                <h2 className="text-center mb-4 fw-bold">Service Request Management</h2>

                <h3 className="text-center mb-4 text-primary">Login</h3>

                {error && (
                  <div className="alert alert-danger" role="alert">
                    {error}
                  </div>
                )}

                <form onSubmit={handleSubmit}>
                  <div className="mb-3">
                    <label htmlFor="role" className="form-label fw-bold">
                      Select Role
                    </label>
                    <select
                      id="role"
                      className="form-select"
                      value={role}
                      onChange={(e) => setRole(e.target.value)}
                      disabled={loading}
                    >
                      <option value="user">User (Requestor)</option>
                      <option value="technician">Technician</option>
                      <option value="hod">HOD</option>
                      <option value="admin">Admin</option>
                    </select>
                  </div>

                  <div className="mb-3">
                    <label htmlFor="email" className="form-label fw-bold">
                      Email
                    </label>
                    <input
                      id="email"
                      type="email"
                      className="form-control"
                      placeholder="Enter email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      disabled={loading}
                    />
                  </div>

                  <div className="mb-4">
                    <label htmlFor="password" className="form-label fw-bold">
                      Password
                    </label>
                    <input
                      id="password"
                      type="password"
                      className="form-control"
                      placeholder="Enter password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      disabled={loading}
                    />
                  </div>

                  <button 
                    type="submit" 
                    className="btn btn-primary w-100 fw-bold"
                    disabled={loading}
                  >
                    {loading ? 'Logging in...' : 'Login'}
                  </button>
                </form>

                <hr className="my-4" />

                <p className="text-center mb-4">
                  Don't have an account?{' '}
                  <Link to="/register" className="text-primary fw-bold">
                    Register here
                  </Link>
                </p>

                <div className="alert alert-info" role="alert">
                  <h6 className="fw-bold mb-3">Demo Credentials:</h6>
                  <p className="mb-2"><strong>User:</strong> email: user@example.com | password: user123</p>
                  <p className="mb-2"><strong>Technician:</strong> email: tech@example.com | password: tech123</p>
                  <p className="mb-2"><strong>HOD:</strong> email: hod@example.com | password: hod123</p>
                  <p className="mb-0"><strong>Admin:</strong> email: admin@example.com | password: admin123</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Login
