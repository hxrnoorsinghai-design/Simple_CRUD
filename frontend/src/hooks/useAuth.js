// hooks/useAuth.js — Shortcut hook to consume AuthContext
//
// Usage in any component:
//   const { user, token, login, logout, isAuthenticated } = useAuth()

import { useContext } from 'react'
import { AuthContext } from '../context/AuthContext'

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used inside an <AuthProvider>')
  }
  return context
}
