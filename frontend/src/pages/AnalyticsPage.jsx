// pages/AnalyticsPage.jsx — Full analytics dashboard with Recharts
//
// Three sections:
//   1. Summary cards (income, expenses, balance, avg expense)
//   2. Category breakdown — horizontal bar chart + top categories
//   3. Monthly trends — grouped bar chart + line chart

import { useEffect, useState } from 'react'
import { getSummary, getByCategory, getMonthly } from '../services/transactionService'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  CartesianGrid, PieChart, Pie, Cell, Legend,
  LineChart, Line,
} from 'recharts'

function fmt(n) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD',
    maximumFractionDigits: 0 }).format(n ?? 0)
}

// Consistent colour palette for pie chart slices
const PIE_COLORS = [
  '#6366f1', '#8b5cf6', '#ec4899', '#f43f5e', '#f97316',
  '#eab308', '#10b981', '#14b8a6', '#3b82f6', '#a855f7',
]

function DarkTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-surface-700 border border-surface-500/40 rounded-xl p-3 text-xs shadow-xl">
      {label && <p className="font-semibold text-white mb-2">{label}</p>}
      {payload.map(p => (
        <p key={p.name} style={{ color: p.fill || p.stroke || p.color }} className="flex gap-3">
          <span>{p.name}</span>
          <span className="font-semibold">{typeof p.value === 'number' ? fmt(p.value) : p.value}</span>
        </p>
      ))}
    </div>
  )
}

// Small summary card used inside analytics
function MetricCard({ label, value, sub, accent }) {
  return (
    <div className="card text-center">
      <p className="text-xs text-gray-500 uppercase tracking-wider mb-2">{label}</p>
      <p className={`text-2xl font-bold ${accent ?? 'text-white'}`}>{value}</p>
      {sub && <p className="text-xs text-gray-600 mt-1">{sub}</p>}
    </div>
  )
}

export default function AnalyticsPage() {
  const [summary,  setSummary]  = useState(null)
  const [bycat,    setBycat]    = useState([])
  const [monthly,  setMonthly]  = useState([])
  const [loading,  setLoading]  = useState(true)

  useEffect(() => {
    async function load() {
      try {
        const [s, c, m] = await Promise.all([getSummary(), getByCategory(), getMonthly()])
        setSummary(s)
        setBycat(c)
        setMonthly(m)
      } catch (e) {
        console.error(e)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  // Compute average expense from category data
  const avgExpense = bycat.length > 0
    ? bycat.reduce((s, c) => s + c.total, 0) / bycat.length
    : 0

  const topCategory = bycat[0]?.category ?? '—'

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-7 w-48 bg-surface-700 rounded animate-pulse" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[1,2,3,4].map(i => <div key={i} className="card h-28 animate-pulse bg-surface-700" />)}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-8">

      {/* ── Header ── */}
      <div>
        <h1 className="page-title">Analytics</h1>
        <p className="text-gray-500 text-sm mt-1">Deep dive into your financial patterns</p>
      </div>

      {/* ── Summary row ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard label="Total Income"   value={fmt(summary?.total_income)}   accent="text-emerald-400" />
        <MetricCard label="Total Expenses" value={fmt(summary?.total_expenses)}  accent="text-red-400" />
        <MetricCard
          label="Net Balance"
          value={fmt(summary?.net_balance)}
          accent={summary?.net_balance >= 0 ? 'text-emerald-400' : 'text-red-400'}
          sub={summary?.net_balance >= 0 ? 'Surplus' : 'Deficit'}
        />
        <MetricCard label="Avg Expense / Category" value={fmt(avgExpense)} sub={`Top: ${topCategory}`} />
      </div>

      {/* ── Monthly trends ── */}
      <div className="card">
        <h2 className="font-semibold text-white mb-6">Monthly Income vs Expenses</h2>
        {monthly.length === 0 ? (
          <div className="h-48 flex items-center justify-center text-gray-600 text-sm">
            Add transactions across multiple months to see trends
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={monthly} barGap={4} barCategoryGap="30%">
              <CartesianGrid vertical={false} stroke="#2d3148" />
              <XAxis dataKey="month" tick={{ fill:'#6b7280', fontSize:12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill:'#6b7280', fontSize:12 }} axisLine={false} tickLine={false}
                tickFormatter={v => `$${(v/1000).toFixed(0)}k`} width={48} />
              <Tooltip content={<DarkTooltip />} cursor={{ fill:'rgba(99,102,241,0.05)' }} />
              <Legend wrapperStyle={{ fontSize: 12, color: '#9ca3af', paddingTop: 16 }} />
              <Bar dataKey="income"   name="Income"   fill="#10b981" radius={[4,4,0,0]} />
              <Bar dataKey="expenses" name="Expenses" fill="#ef4444" radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* ── Spending trend line ── */}
      {monthly.length > 1 && (
        <div className="card">
          <h2 className="font-semibold text-white mb-6">Spending Trend</h2>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={monthly}>
              <CartesianGrid vertical={false} stroke="#2d3148" />
              <XAxis dataKey="month" tick={{ fill:'#6b7280', fontSize:12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill:'#6b7280', fontSize:12 }} axisLine={false} tickLine={false}
                tickFormatter={v => `$${(v/1000).toFixed(1)}k`} width={48} />
              <Tooltip content={<DarkTooltip />} />
              <Line type="monotone" dataKey="expenses" name="Expenses" stroke="#ef4444"
                strokeWidth={2} dot={{ fill:'#ef4444', r:4 }} activeDot={{ r:6 }} />
              <Line type="monotone" dataKey="income" name="Income" stroke="#10b981"
                strokeWidth={2} dot={{ fill:'#10b981', r:4 }} activeDot={{ r:6 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* ── Category breakdown ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Pie chart */}
        <div className="card">
          <h2 className="font-semibold text-white mb-4">Spending by Category</h2>
          {bycat.length === 0 ? (
            <div className="h-48 flex items-center justify-center text-gray-600 text-sm">
              Add expense transactions to see category breakdown
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie
                  data={bycat}
                  dataKey="total"
                  nameKey="category"
                  cx="50%" cy="50%"
                  innerRadius={65} outerRadius={105}
                  paddingAngle={3}
                >
                  {bycat.map((_, i) => (
                    <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip content={<DarkTooltip />} />
                <Legend
                  formatter={v => <span className="text-xs text-gray-400">{v}</span>}
                  wrapperStyle={{ paddingTop: 12 }}
                />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Category table */}
        <div className="card">
          <h2 className="font-semibold text-white mb-4">Category Totals</h2>
          {bycat.length === 0 ? (
            <div className="h-48 flex items-center justify-center text-gray-600 text-sm">
              No expense data yet
            </div>
          ) : (
            <div className="space-y-3">
              {bycat.map((item, i) => {
                const maxTotal = bycat[0]?.total || 1
                const pct = Math.round((item.total / maxTotal) * 100)
                return (
                  <div key={item.category}>
                    <div className="flex items-center justify-between text-sm mb-1">
                      <div className="flex items-center gap-2">
                        <div
                          className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                          style={{ background: PIE_COLORS[i % PIE_COLORS.length] }}
                        />
                        <span className="text-gray-300">{item.category}</span>
                        <span className="text-gray-600 text-xs">({item.count})</span>
                      </div>
                      <span className="font-semibold text-white">{fmt(item.total)}</span>
                    </div>
                    {/* Progress bar */}
                    <div className="h-1.5 bg-surface-700 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${pct}%`,
                          background: PIE_COLORS[i % PIE_COLORS.length],
                        }}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>

      </div>
    </div>
  )
}
