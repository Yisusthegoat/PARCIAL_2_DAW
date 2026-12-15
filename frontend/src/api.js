const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080'
const TOKEN_KEY = 'daweb.jwt'

export function getStoredToken() {
  return window.localStorage.getItem(TOKEN_KEY)
}

export function saveToken(token) {
  window.localStorage.setItem(TOKEN_KEY, token)
}

export function clearToken() {
  window.localStorage.removeItem(TOKEN_KEY)
}

export async function apiRequest(path, options = {}) {
  const { auth = true, ...fetchOptions } = options
  const headers = new Headers(fetchOptions.headers)

  if (fetchOptions.body != null && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }

  const token = auth ? getStoredToken() : null
  if (token) {
    headers.set('Authorization', `Bearer ${token}`)
  }

  const response = await fetch(`${API_URL}${path}`, {
    ...fetchOptions,
    headers,
  })

  const responseBody = response.status === 204
    ? null
    : await response.json().catch(() => null)

  if (!response.ok) {
    throw new Error(
      responseBody?.detail
      || responseBody?.message
      || `La solicitud falló (${response.status}).`,
    )
  }

  return responseBody
}

export function login(credentials) {
  return apiRequest('/login', {
    method: 'POST',
    body: JSON.stringify(credentials),
    auth: false,
  })
}

export function register(credentials) {
  return apiRequest('/register', {
    method: 'POST',
    body: JSON.stringify(credentials),
    auth: false,
  })
}

export function getStudents() {
  return apiRequest('/api/students')
}

export function createStudent(student) {
  return apiRequest('/api/students', {
    method: 'POST',
    body: JSON.stringify(student),
  })
}

export function updateStudent(id, student) {
  return apiRequest(`/api/students/${id}`, {
    method: 'PUT',
    body: JSON.stringify(student),
  })
}

export function deleteStudent(id) {
  return apiRequest(`/api/students/${id}`, { method: 'DELETE' })
}
