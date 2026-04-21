// App.jsx — Root component: sets up routing and global auth context.
//
// Route structure:
//   /login        → LoginPage        (public)
//   /register     → RegisterPage     (public)
//   /             → DashboardPage    (protected)
//   /transactions → TransactionsPage (protected)
//   /analytics    → AnalyticsPage    (protected)

import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import ProtectedRoute from './components/ProtectedRoute'
import Navbar from './components/Navbar'

import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import DashboardPage from './pages/DashboardPage'
import TransactionsPage from './pages/TransactionsPage'
import AnalyticsPage from './pages/AnalyticsPage'

// AppLayout wraps all protected pages with the shared Navbar + page container
function AppLayout() {
  return (
    <div className="min-h-screen bg-surface-900">
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Outlet renders the matched child route's page component */}
        <Outlet />
      </main>
    </div>
  )
}

export default function App() {
  return (
    // AuthProvider wraps everything so any component can read auth state
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* ── Public routes ── */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* ── Protected routes ── redirects to /login if not authenticated */}
          <Route element={<ProtectedRoute />}>
            <Route element={<AppLayout />}>
              <Route path="/" element={<DashboardPage />} />
              <Route path="/transactions" element={<TransactionsPage />} />
              <Route path="/analytics" element={<AnalyticsPage />} />
            </Route>
          </Route>

          {/* Catch-all: redirect unknown routes to dashboard */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
