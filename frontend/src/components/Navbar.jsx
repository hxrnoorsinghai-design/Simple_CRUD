// components/Navbar.jsx — Top navigation bar
//
// Shows the app name, navigation links, current user, and a logout button.
// Active links are highlighted using NavLink's `isActive` prop from React Router.

import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'

const NAV_LINKS = [
  { to: '/',             label: 'Dashboard'    },
  { to: '/transactions', label: 'Transactions' },
  { to: '/analytics',   label: 'Analytics'    },
]

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    navigate('/login')
  }

  return (
    <header className="sticky top-0 z-50 border-b border-surface-500/30 bg-surface-800/80 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">

          {/* ── Brand ── */}
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-500 to-violet-500 flex items-center justify-center">
              <span className="text-white font-bold text-sm">EI</span>
            </div>
            <span className="font-bold text-white text-lg tracking-tight">
              Expense Intelligence
            </span>
          </div>

          {/* ── Nav links ── */}
          <nav className="hidden sm:flex items-center gap-1">
            {NAV_LINKS.map(({ to, label }) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/'}
                className={({ isActive }) =>
                  `px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? 'bg-brand-500/15 text-brand-400'
                      : 'text-gray-400 hover:text-white hover:bg-surface-700'
                  }`
                }
              >
                {label}
              </NavLink>
            ))}
          </nav>

          {/* ── User + logout ── */}
          <div className="flex items-center gap-3">
            <div className="hidden sm:block text-right">
              <p className="text-sm font-medium text-white">{user?.username}</p>
              <p className="text-xs text-gray-500">{user?.email}</p>
            </div>
            <button
              onClick={handleLogout}
              className="btn-ghost text-sm px-3 py-1.5"
            >
              Sign out
            </button>
          </div>

        </div>
      </div>

      {/* Mobile bottom nav */}
      <div className="sm:hidden flex border-t border-surface-500/30">
        {NAV_LINKS.map(({ to, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              `flex-1 py-2 text-center text-xs font-medium transition-colors ${
                isActive ? 'text-brand-400' : 'text-gray-500'
              }`
            }
          >
            {label}
          </NavLink>
        ))}
      </div>
    </header>
  )
}
