// services/api.js — Configured Axios instance
//
// All API calls go through this instance so we never repeat the base URL
// or the Authorization header setup. Two interceptors are added:
//
//   Request interceptor  → attaches "Bearer <token>" to every request
//   Response interceptor → redirects to /login on 401 (expired token)

import axios from 'axios'

const api = axios.create({
  // Vite's proxy rewrites /auth, /transactions, /analytics → localhost:8000
  // so we don't need a full URL here during development
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000',
  headers: { 'Content-Type': 'application/json' },
})

// ── Request interceptor ────────────────────────────────────────────────────
// Runs before every request — reads the token from localStorage and attaches it
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('ei_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// ── Response interceptor ───────────────────────────────────────────────────
// Runs after every response — handles auth errors globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid — clear storage and redirect to login
      localStorage.removeItem('ei_token')
      localStorage.removeItem('ei_user')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

export default api
