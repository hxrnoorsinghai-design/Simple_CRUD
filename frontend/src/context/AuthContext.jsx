// context/AuthContext.jsx — Global authentication state
//
// This context stores:
//   - `user`  : the logged-in user object (or null)
//   - `token` : the JWT string (or null)
//   - `login(tokenData)` : called after a successful login/register
//   - `logout()`         : clears state and token
//
// The token is persisted to localStorage so the user stays logged in
// across page refreshes.

import { createContext, useState, useEffect, useCallback } from 'react'

// Create the context object — components import this to read auth state
export const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('ei_token'))
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem('ei_user')
    return stored ? JSON.parse(stored) : null
  })

  // Called after a successful login or register API response
  const login = useCallback((tokenData) => {
    // tokenData = { access_token, token_type, user }
    setToken(tokenData.access_token)
    setUser(tokenData.user)
    localStorage.setItem('ei_token', tokenData.access_token)
    localStorage.setItem('ei_user', JSON.stringify(tokenData.user))
  }, [])

  // Clears all auth state — used on logout
  const logout = useCallback(() => {
    setToken(null)
    setUser(null)
    localStorage.removeItem('ei_token')
    localStorage.removeItem('ei_user')
  }, [])

  const value = { token, user, login, logout, isAuthenticated: !!token }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
