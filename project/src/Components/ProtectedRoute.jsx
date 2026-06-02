import { Navigate } from 'react-router-dom'
import { useAuth } from '../Context/AuthContext'

export function ProtectedRoute({ children, requiredRole }) {
  const { isAuthenticated, user } = useAuth()

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  if (requiredRole && user.role) {
    const userRole = user.role.trim().toLowerCase();
    const allowedRole = requiredRole.trim().toLowerCase();

    console.log(`Protected Route Debug: User Role: '${userRole}', Required: '${allowedRole}', Original User Role: '${user.role}'`);

    if (userRole !== allowedRole) {
      if (userRole === 'requestor' && allowedRole === 'user') {
        // Allow
      } else {
        return <Navigate to="/unauthorized" replace />
      }
    }
  } else if (!user.role) {
    return <Navigate to="/login" replace />
  }

  return children
}
