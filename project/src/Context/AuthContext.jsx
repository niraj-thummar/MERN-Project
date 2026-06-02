import { createContext, useState, useContext, useEffect } from 'react'
import { authAPI } from '../utils/api'

const AuthContext = createContext()

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null) //kyo user chhe
  const [isAuthenticated, setIsAuthenticated] = useState(false) //login chhe ke nai
  const [loading, setLoading] = useState(false) //api call chalu chhe ke nai
  const [error, setError] = useState(null) //api call ma error aave to te store karva mate

  useEffect(() => {
    const storedUser = localStorage.getItem('user')
    const token = localStorage.getItem('token')
    
    if (storedUser && token) {
      try {
        setUser(JSON.parse(storedUser))
        setIsAuthenticated(true)
      } catch (err) {
        console.error('Error parsing stored user:', err)
        localStorage.removeItem('user')
        localStorage.removeItem('token')
      }
    }
  }, [])

  const login = async (email, password, role) => {
    setLoading(true)
    setError(null)
    
    try {
      const response = await authAPI.login({ email, password, role })
      
      if (response.success && response.token) {
        const userData = {
          id: response.user?.id || email,
          username: response.user?.name || email,
          email: response.user?.email || email,
          role: response.user?.role || role
        }
        
        setUser(userData)
        setIsAuthenticated(true)
        localStorage.setItem('token', response.token)
        localStorage.setItem('user', JSON.stringify(userData))
        return true
      }
      
      setError(response.message || 'Login failed')
      return false
    } catch (err) {
      const errorMessage = err.message || 'Login failed. Please try again.'
      setError(errorMessage)
      console.error('Login error:', err)
      return false
    } finally {
      setLoading(false)
    }
  }

  const logout = async () => {
    try {
      await authAPI.logout()
    } catch (err) {
      console.error('Logout error:', err)
    } finally {
      setUser(null)
      setIsAuthenticated(false)
      localStorage.removeItem('user')
      localStorage.removeItem('token')
    }
  }

  const value = {
    user,
    isAuthenticated,
    loading,
    error,
    login,
    logout
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
