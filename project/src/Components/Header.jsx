import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../Context/AuthContext'

function Header() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const getRolePath = () => {
    if (!user?.role) return '/'
    const roleMap = {
      'REQUESTOR': '/user',
      'ADMIN': '/admin',
      'HOD': '/hod',
      'TECHNICIAN': '/technician'
    }
    return roleMap[user.role] || '/'
  }

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-dark shadow">
      <div className="container-fluid">
        <Link className="navbar-brand fw-bold" to={getRolePath()}>
          SRMS
        </Link>

        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarNav"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className="collapse navbar-collapse" id="navbarNav">
      
          <ul className="navbar-nav me-auto">

            <li className="nav-item">
              <NavLink className="nav-link" to="/requestor">
                Requestor
              </NavLink>
            </li>

            <li className="nav-item">
              <NavLink className="nav-link" to="/technician">
                Technician
              </NavLink>
            </li>

            <li className="nav-item">
              <NavLink className="nav-link" to="/hod">
                HOD
              </NavLink>
            </li>

            <li className="nav-item dropdown">
              <button
                className="nav-link dropdown-toggle btn btn-link text-white"
                data-bs-toggle="dropdown"
                type="button"
              >
                Masters
              </button>

              <ul className="dropdown-menu dropdown-menu-dark">
                <li>
                  <NavLink className="dropdown-item" to="/status-master">
                    Service Status
                  </NavLink>
                </li>
                <li>
                  <NavLink className="dropdown-item" to="/dept-master">
                    Service Department
                  </NavLink>
                </li>
                <li>
                  <NavLink className="dropdown-item" to="/dept-person-master">
                    Department Person
                  </NavLink>
                </li>
                <li>
                  <NavLink className="dropdown-item" to="/service-type">
                    Service Type
                  </NavLink>
                </li>
                <li>
                  <NavLink className="dropdown-item" to="/request-type">
                    Request Type
                  </NavLink>
                </li>
                <li>
                  <NavLink className="dropdown-item" to="/type-wise-person">
                    Type Wise Person
                  </NavLink>
                </li>
              </ul>
            </li>
          </ul>

          <div className="d-flex gap-2 align-items-center">
            <NavLink
              className="btn btn-outline-light btn-sm"
              to="/add-request"
            >
              + Add Request
            </NavLink>

            {user && (
              <div className="dropdown">
                <button
                  className="btn btn-outline-light btn-sm dropdown-toggle"
                  type="button"
                  data-bs-toggle="dropdown"
                >
                  👤 {user.username || user.email}
                </button>
                <ul className="dropdown-menu dropdown-menu-dark dropdown-menu-end">
                  <li>
                    <span className="dropdown-item text-muted small">
                      Role: {user.role === 'REQUESTOR' ? 'User' : user.role}
                    </span>
                  </li>
                  <li><hr className="dropdown-divider" /></li>
                  <li>
                    <NavLink className="dropdown-item" to="/profile">
                      📋 My Profile
                    </NavLink>
                  </li>
                  <li><hr className="dropdown-divider" /></li>
                  <li>
                    <button 
                      className="dropdown-item text-danger"
                      onClick={handleLogout}
                    >
                      🚪 Logout
                    </button>
                  </li>
                </ul>
              </div>
            )}
          </div>

        </div>
      </div>
    </nav>
  )
}

export default Header
