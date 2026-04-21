// pages/TransactionsPage.jsx — Full CRUD table with filters and pagination

import { useState, useEffect, useCallback } from 'react'
import {
  getTransactions, createTransaction, updateTransaction,
  deleteTransaction, exportCsv,
} from '../services/transactionService'
import TransactionTable from '../components/TransactionTable'
import TransactionForm  from '../components/TransactionForm'
import FilterBar        from '../components/FilterBar'

const DEFAULT_FILTERS = {
  search: '', type: '', category: '', date_from: '', date_to: '',
  sort_by: 'date', order: 'desc',
}

export default function TransactionsPage() {
  const [data,        setData]        = useState({ items: [], total: 0, total_pages: 0 })
  const [filters,     setFilters]     = useState(DEFAULT_FILTERS)
  const [page,        setPage]        = useState(1)
  const [loading,     setLoading]     = useState(true)
  const [saving,      setSaving]      = useState(false)
  const [showForm,    setShowForm]    = useState(false)
  const [editTarget,  setEditTarget]  = useState(null)   // tx being edited, or null for new
  const [deleteId,    setDeleteId]    = useState(null)   // shows confirm prompt

  // ── Fetch transactions ──────────────────────────────────────────────────────
  const fetchData = useCallback(async () => {
    setLoading(true)
    try {
      // Strip empty filter values so the API doesn't receive empty strings
      const params = Object.fromEntries(
        Object.entries({ ...filters, page, per_page: 20 })
          .filter(([, v]) => v !== '' && v !== null)
      )
      const result = await getTransactions(params)
      setData(result)
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }, [filters, page])

  useEffect(() => { fetchData() }, [fetchData])

  // ── Filter change handler ────────────────────────────────────────────────────
  function handleFilterChange(key, value) {
    if (key === '__reset__') {
      setFilters(DEFAULT_FILTERS)
      setPage(1)
    } else {
      setFilters(f => ({ ...f, [key]: value }))
      setPage(1) // reset page on filter change
    }
  }

  // ── Save (create or update) ─────────────────────────────────────────────────
  async function handleSave(formData) {
    setSaving(true)
    try {
      if (editTarget) {
        await updateTransaction(editTarget.id, formData)
      } else {
        await createTransaction(formData)
      }
      setShowForm(false)
      setEditTarget(null)
      fetchData()
    } catch (e) {
      alert(e.response?.data?.detail || 'Failed to save transaction')
    } finally {
      setSaving(false)
    }
  }

  // ── Delete ──────────────────────────────────────────────────────────────────
  async function handleDelete(id) {
    try {
      await deleteTransaction(id)
      setDeleteId(null)
      fetchData()
    } catch (e) {
      alert('Failed to delete transaction')
    }
  }

  function openEdit(tx) {
    setEditTarget(tx)
    setShowForm(true)
  }

  function openNew() {
    setEditTarget(null)
    setShowForm(true)
  }

  // ── CSV Export ───────────────────────────────────────────────────────────────
  async function handleExport() {
    try {
      await exportCsv({
        type: filters.type || undefined,
        category: filters.category || undefined,
        date_from: filters.date_from || undefined,
        date_to: filters.date_to || undefined,
      })
    } catch (e) {
      alert('Export failed')
    }
  }

  return (
    <div className="space-y-6">

      {/* ── Header ── */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-title">Transactions</h1>
          <p className="text-gray-500 text-sm mt-1">
            {data.total} total record{data.total !== 1 ? 's' : ''}
          </p>
        </div>
        <button onClick={openNew} className="btn-primary">
          + New Transaction
        </button>
      </div>

      {/* ── Filters ── */}
      <FilterBar filters={filters} onChange={handleFilterChange} onExport={handleExport} />

      {/* ── Table ── */}
      <TransactionTable
        transactions={data.items}
        loading={loading}
        onEdit={openEdit}
        onDelete={id => setDeleteId(id)}
      />

      {/* ── Pagination ── */}
      {data.total_pages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-2">
          <button
            onClick={() => setPage(p => Math.max(1, p - 1))}
            disabled={page === 1}
            className="btn-ghost px-3 py-1.5 text-sm disabled:opacity-40"
          >
            ← Prev
          </button>
          <span className="text-gray-500 text-sm px-4">
            Page {page} of {data.total_pages}
          </span>
          <button
            onClick={() => setPage(p => Math.min(data.total_pages, p + 1))}
            disabled={page === data.total_pages}
            className="btn-ghost px-3 py-1.5 text-sm disabled:opacity-40"
          >
            Next →
          </button>
        </div>
      )}

      {/* ── Add / Edit modal ── */}
      {showForm && (
        <TransactionForm
          initial={editTarget}
          onSave={handleSave}
          onClose={() => { setShowForm(false); setEditTarget(null) }}
          loading={saving}
        />
      )}

      {/* ── Delete confirmation ── */}
      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-surface-800 border border-surface-500/40 rounded-2xl shadow-2xl p-6 max-w-sm w-full text-center">
            <div className="text-4xl mb-4">🗑️</div>
            <h3 className="text-lg font-semibold text-white mb-2">Delete transaction?</h3>
            <p className="text-gray-500 text-sm mb-6">This cannot be undone.</p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteId(null)} className="btn-ghost flex-1">Cancel</button>
              <button onClick={() => handleDelete(deleteId)} className="flex-1 bg-red-500 hover:bg-red-600 text-white font-semibold py-2 rounded-lg transition-colors">
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  )
}
