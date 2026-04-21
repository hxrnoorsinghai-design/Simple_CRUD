// pages/DashboardPage.jsx — Overview with key metrics and a mini chart

import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { getSummary, getMonthly, getTransactions } from '../services/transactionService'
import StatCard from '../components/StatCard'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
} from 'recharts'

// Format a number as USD currency
function fmt(n) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD',
    maximumFractionDigits: 0 }).format(n)
}

// Custom Recharts tooltip styled to match the dark theme
function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-surface-700 border border-surface-500/40 rounded-xl p-3 text-xs shadow-xl">
      <p className="font-semibold text-white mb-2">{label}</p>
      {payload.map(p => (
        <p key={p.name} style={{ color: p.color }} className="flex gap-2">
          <span>{p.name}</span>
          <span className="font-semibold">{fmt(p.value)}</span>
        </p>
      ))}
    </div>
  )
}

export default function DashboardPage() {
  const { user } = useAuth()
  const [summary,  setSummary]  = useState(null)
  const [monthly,  setMonthly]  = useState([])
  const [recent,   setRecent]   = useState([])
  const [loading,  setLoading]  = useState(true)

  useEffect(() => {
    async function load() {
      try {
        const [s, m, t] = await Promise.all([
          getSummary(),
          getMonthly(),
          getTransactions({ per_page: 5, sort_by: 'date', order: 'desc' }),
        ])
        setSummary(s)
        setMonthly(m.slice(-6)) // last 6 months
        setRecent(t.items)
      } catch (e) {
        console.error(e)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const greeting = () => {
    const h = new Date().getHours()
    if (h < 12) return 'Good morning'
    if (h < 18) return 'Good afternoon'
    return 'Good evening'
  }

  return (
    <div className="space-y-8">

      {/* ── Header ── */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="page-title">{greeting()}, {user?.username} 👋</h1>
          <p className="text-gray-500 mt-1 text-sm">Here's your financial overview</p>
        </div>
        <Link to="/transactions" className="btn-primary text-sm">
          + Add Transaction
        </Link>
      </div>

      {/* ── Stat cards ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Income"
          value={loading ? '…' : fmt(summary?.total_income ?? 0)}
          subtitle={`${summary?.income_count ?? 0} transactions`}
          color="green"
          icon="💰"
        />
        <StatCard
          title="Total Expenses"
          value={loading ? '…' : fmt(summary?.total_expenses ?? 0)}
          subtitle={`${summary?.expense_count ?? 0} transactions`}
          color="red"
          icon="💸"
        />
        <StatCard
          title="Net Balance"
          value={loading ? '…' : fmt(summary?.net_balance ?? 0)}
          subtitle={summary?.net_balance >= 0 ? 'On track ✓' : 'Overspending'}
          color={summary?.net_balance >= 0 ? 'green' : 'red'}
          icon="⚖️"
        />
        <StatCard
          title="Total Transactions"
          value={loading ? '…' : (summary?.transaction_count ?? 0).toString()}
          subtitle="All time"
          color="indigo"
          icon="📊"
        />
      </div>

      {/* ── Chart + Recent transactions ── */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">

        {/* Monthly bar chart */}
        <div className="lg:col-span-3 card">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-semibold text-white">Monthly Overview</h2>
            <Link to="/analytics" className="text-xs text-brand-400 hover:text-brand-300">
              Full analytics →
            </Link>
          </div>
          {monthly.length === 0 && !loading ? (
            <div className="h-48 flex items-center justify-center text-gray-600 text-sm">
              Add transactions to see your monthly chart
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={monthly} barGap={4}>
                <CartesianGrid vertical={false} stroke="#2d3148" />
                <XAxis
                  dataKey="month"
                  tick={{ fill: '#6b7280', fontSize: 11 }}
                  axisLine={false} tickLine={false}
                />
                <YAxis
                  tick={{ fill: '#6b7280', fontSize: 11 }}
                  axisLine={false} tickLine={false}
                  tickFormatter={v => `$${(v/1000).toFixed(0)}k`}
                  width={45}
                />
                <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(99,102,241,0.05)' }} />
                <Bar dataKey="income"   name="Income"   fill="#10b981" radius={[4,4,0,0]} />
                <Bar dataKey="expenses" name="Expenses" fill="#ef4444" radius={[4,4,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Recent transactions */}
        <div className="lg:col-span-2 card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-white">Recent</h2>
            <Link to="/transactions" className="text-xs text-brand-400 hover:text-brand-300">
              View all →
            </Link>
          </div>
          <div className="space-y-3">
            {loading && Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-10 bg-surface-700 rounded-lg animate-pulse" />
            ))}
            {!loading && recent.length === 0 && (
              <p className="text-gray-600 text-sm text-center py-8">No transactions yet</p>
            )}
            {!loading && recent.map(tx => (
              <div key={tx.id} className="flex items-center justify-between py-2 border-b border-surface-500/20 last:border-0">
                <div>
                  <p className="text-sm text-gray-300 font-medium">{tx.category}</p>
                  <p className="text-xs text-gray-600">{tx.date}</p>
                </div>
                <span className={`text-sm font-semibold tabular-nums ${
                  tx.type === 'income' ? 'text-emerald-400' : 'text-red-400'
                }`}>
                  {tx.type === 'income' ? '+' : '-'}${Number(tx.amount).toFixed(2)}
                </span>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  )
}
