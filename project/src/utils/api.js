const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
export const apiCall = async (endpoint, options = {}) => {
  let url = `${API_URL}${endpoint}`
  
  // Add cache-busting for GET requests
  if (!options.method || options.method === 'GET') {
    const separator = url.includes('?') ? '&' : '?'
    url += `${separator}t=${Date.now()}`
  }
  
  const token = localStorage.getItem('token')

  const headers = {
    'Content-Type': 'application/json',
    'Cache-Control': 'no-cache, no-store, must-revalidate',
    'Pragma': 'no-cache',
    'Expires': '0',
    ...options.headers,
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`
  }

  try {
    const response = await fetch(url, {
      ...options,
      headers,
    })

    const data = await response.json()

    if (!response.ok) {
      console.log('API Response Error:', { status: response.status, data })
      return data
    }

    return data
  } catch (error) {
    console.error('API Call Error:', error)
    throw error
  }
}

export const authAPI = {
  register: (data) => apiCall('/auth/register', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
  login: (credentials) => apiCall('/auth/login', {
    method: 'POST',
    body: JSON.stringify(credentials),
  }),
  logout: () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    return Promise.resolve()
  },
}

export const userAPI = {
  getProfile: () => apiCall('/users/profile/me'),
  updateProfile: (data) => apiCall('/users/profile/update', {
    method: 'PUT',
    body: JSON.stringify(data),
  }),
  getAll: () => apiCall('/users'),
  create: (data) => apiCall('/users', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
  update: (id, data) => apiCall(`/users/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  }),
  delete: (id) => apiCall(`/users/${id}`, {
    method: 'DELETE',
  }),
}

export const serviceRequestAPI = {
  getAll: () => apiCall('/service-requests'),
  getById: (id) => apiCall(`/service-requests/${id}`),
  create: (data) => apiCall('/service-requests', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
  update: (id, data) => apiCall(`/service-requests/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  }),
  delete: (id) => apiCall(`/service-requests/${id}`, {
    method: 'DELETE',
  }),
  getMyRequests: () => apiCall('/service-requests/my'),
  getByUser: (userId) => apiCall(`/service-requests/user/${userId}`),
  getByStatus: (status) => apiCall(`/service-requests/status/${status}`),
}

export const statusAPI = {
  getAll: () => apiCall('/status'),
  getById: (id) => apiCall(`/status/${id}`),
  create: (data) => apiCall('/status', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
  update: (id, data) => apiCall(`/status/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  }),
  delete: (id) => apiCall(`/status/${id}`, {
    method: 'DELETE',
  }),
}

export const serviceDeptAPI = {
  getAll: () => apiCall('/service-depts'),
  getById: (id) => apiCall(`/service-depts/${id}`),
  create: (data) => apiCall('/service-depts', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
  update: (id, data) => apiCall(`/service-depts/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  }),
  delete: (id) => apiCall(`/service-depts/${id}`, {
    method: 'DELETE',
  }),
}

export const deptPersonAPI = {
  getAll: () => apiCall('/department-person'),
  getById: (id) => apiCall(`/department-person/${id}`),
  create: (data) => apiCall('/department-person', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
  update: (id, data) => apiCall(`/department-person/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  }),
  delete: (id) => apiCall(`/department-person/${id}`, {
    method: 'DELETE',
  }),
}

export const campusAPI = {
  getAll: () => apiCall('/campuses'),
  getById: (id) => apiCall(`/campuses/${id}`),
  create: (data) => apiCall('/campuses', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
  update: (id, data) => apiCall(`/campuses/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  }),
  delete: (id) => apiCall(`/campuses/${id}`, {
    method: 'DELETE',
  }),
}

export const serviceTypeAPI = {
  getAll: () => apiCall('/service-types'),
  getById: (id) => apiCall(`/service-types/${id}`),
  create: (data) => apiCall('/service-types', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
  update: (id, data) => apiCall(`/service-types/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  }),
  delete: (id) => apiCall(`/service-types/${id}`, {
    method: 'DELETE',
  }),
}

export const serviceRequestTypeAPI = {
  getAll: () => apiCall('/service-request-types'),
  getById: (id) => apiCall(`/service-request-types/${id}`),
  create: (data) => apiCall('/service-request-types', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
  update: (id, data) => apiCall(`/service-request-types/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  }),
  delete: (id) => apiCall(`/service-request-types/${id}`, {
    method: 'DELETE',
  }),
}

export const staffAPI = {
  getAll: () => apiCall('/staff'),
  getById: (id) => apiCall(`/staff/${id}`),
  create: (data) => apiCall('/staff', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
  update: (id, data) => apiCall(`/staff/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  }),
  delete: (id) => apiCall(`/staff/${id}`, {
    method: 'DELETE',
  }),
}

export const serviceRequestReplyAPI = {
  getAll: () => apiCall('/service-request-replies'),
  create: (data) => apiCall('/service-request-replies', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
  update: (id, data) => apiCall(`/service-request-replies/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  }),
  delete: (id) => apiCall(`/service-request-replies/${id}`, {
    method: 'DELETE',
  }),
}

export const typeWisePersonAPI = {
  getAll: () => apiCall('/type-wise-persons'),
  getById: (id) => apiCall(`/type-wise-persons/${id}`),
  create: (data) => apiCall('/type-wise-persons', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
  update: (id, data) => apiCall(`/type-wise-persons/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  }),
  delete: (id) => apiCall(`/type-wise-persons/${id}`, {
    method: 'DELETE',
  }),
}
