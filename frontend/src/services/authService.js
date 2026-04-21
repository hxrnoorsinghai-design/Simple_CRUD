// services/authService.js — Auth API calls
//
// Functions here map directly to FastAPI auth routes:
//   POST /auth/register
//   POST /auth/login
//   GET  /auth/me

import api from './api'

/**
 * Register a new user.
 * @param {{ username, email, password }} data
 * @returns {Promise<{ access_token, user }>}
 */
export async function register(data) {
  const res = await api.post('/auth/register', data)
  return res.data
}

/**
 * Log in with email and password.
 * @param {{ email, password }} data
 * @returns {Promise<{ access_token, user }>}
 */
export async function login(data) {
  const res = await api.post('/auth/login', data)
  return res.data
}

/**
 * Get the currently authenticated user's profile.
 * @returns {Promise<{ id, username, email, created_at }>}
 */
export async function getMe() {
  const res = await api.get('/auth/me')
  return res.data
}
