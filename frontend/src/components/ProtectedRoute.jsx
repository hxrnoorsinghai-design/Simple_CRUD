// components/ProtectedRoute.jsx — Guards private routes
//
// If the user is not authenticated, redirect them to /login.
// Otherwise, render the child route via <Outlet />.

import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'

export default function ProtectedRoute() {
  const { isAuthenticated } = useAuth()

  if (!isAuthenticated) {
    // `replace` prevents the login page from being in browser history
    return <Navigate to="/login" replace />
  }

  // Render the matched child route (DashboardPage, etc.)
  return <Outlet />
}
