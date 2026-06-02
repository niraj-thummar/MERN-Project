import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useState, useRef, useEffect } from 'react'
import { useAuth } from '../Context/AuthContext'

function AdminLayout({ children }) {
  const { logout, user } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [isLoggingOut, setIsLoggingOut] = useState(false)
  const dropdownRef = useRef(null)

  // Close dropdown when route changes
  useEffect(() => {
    closeDropdown()
  }, [location.pathname])

  const handleLogout = async () => {
    setIsLoggingOut(true)
    try {
      await logout()
      navigate('/login')
    } catch (err) {
      console.error('Logout error:', err)
    } finally {
      setIsLoggingOut(false)
    }
  }

  const closeDropdown = () => {
    // Close the Masters dropdown
    if (dropdownRef.current) {
      const toggleButton = dropdownRef.current.querySelector('[data-bs-toggle="dropdown"]')
      if (toggleButton) {
        try {
          const dropdown = new window.bootstrap.Dropdown(toggleButton)
          dropdown.hide()
        } catch (e) {
          // Fallback: click to toggle
          toggleButton.click()
        }
      }
    }
  }

  return (
    <div className="d-flex flex-column min-vh-100">
      <nav className="navbar navbar-expand-lg navbar-dark bg-dark shadow">
        <div className="container-fluid">
          <Link className="navbar-brand fw-bold" to="/admin/dashboard">
            SRMS - Admin
          </Link>

          <button
            className="navbar-toggler"
            type="button"
            data-bs-toggle="collapse"
            data-bs-target="#adminNavbarNav"
          >
            <span className="navbar-toggler-icon"></span>
          </button>

          <div className="collapse navbar-collapse" id="adminNavbarNav">
            <ul className="navbar-nav me-auto">
              <li className="nav-item">
                <Link className="nav-link" to="/admin/dashboard">
                  Dashboard
                </Link>
              </li>

              <li className="nav-item dropdown" ref={dropdownRef}>
                <button
                  className="nav-link dropdown-toggle btn btn-link text-white"
                  data-bs-toggle="dropdown"
                  type="button"
                >
                  Masters
                </button>
                <ul className="dropdown-menu" style={{ maxHeight: '500px', overflowY: 'auto', zIndex: 1050 }}>
                  <li>
                    <Link className="dropdown-item" to="/admin/service-status">
                      Service Status
                    </Link>
                  </li>
                  <li>
                    <Link className="dropdown-item" to="/admin/service-type">
                      Service Type
                    </Link>
                  </li>
                  <li>
                    <Link className="dropdown-item" to="/admin/service-department">
                      Service Department
                    </Link>
                  </li>
                  <li>
                    <Link className="dropdown-item" to="/admin/service-request-type">
                      Service Request Type
                    </Link>
                  </li>
                  <li>
                    <Link className="dropdown-item" to="/admin/dept-person">
                      Dept. Person
                    </Link>
                  </li>
                  <li>
                    <Link className="dropdown-item" to="/admin/type-wise-person">
                      Type Wise Person
                    </Link>
                  </li>
                  <li>
                    <Link className="dropdown-item" to="/admin/staff">
                      Staff
                    </Link>
                  </li>
                </ul>
              </li>

              <li className="nav-item">
                <Link className="nav-link" to="/admin/users">
                  Manage Users
                </Link>
              </li>

              <li className="nav-item">
                <Link className="nav-link" to="/admin/all-requests">
                  All Requests
                </Link>
              </li>
            </ul>

            <ul className="navbar-nav ms-auto">
              <li className="nav-item dropdown">
                <button
                  className="nav-link dropdown-toggle btn btn-link text-white"
                  data-bs-toggle="dropdown"
                  type="button"
                >
                  {user?.username} ({user?.role})
                </button>
                <ul className="dropdown-menu dropdown-menu-end">
                  <li>
                    <Link className="dropdown-item" to="/profile">
                      📋 My Profile
                    </Link>
                  </li>
                  <li><hr className="dropdown-divider" /></li>
                  <li>
                    <button
                      className="dropdown-item"
                      onClick={handleLogout}
                      disabled={isLoggingOut}
                    >
                      {isLoggingOut ? 'Logging out...' : 'Logout'}
                    </button>
                  </li>
                </ul>
              </li>
            </ul>
          </div>
        </div>
      </nav>

      <main className="container-fluid my-4 flex-grow-1">
        {children}
      </main>

      <footer className="bg-dark text-white text-center py-3 mt-5">
        <p className="mb-0">&copy; 2024 Service Request Management System. All rights reserved.</p>
      </footer>
    </div>
  )
}

export default AdminLayout
