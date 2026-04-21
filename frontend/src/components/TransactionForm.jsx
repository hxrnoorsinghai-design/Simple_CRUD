// components/TransactionForm.jsx — Modal form for creating and editing transactions
//
// Props:
//   initial  : object | null  — if set, pre-fills the form (edit mode)
//   onSave   : fn(data)       — called with form data on submit
//   onClose  : fn             — called to close the modal
//   loading  : bool           — disables submit while saving

import { useState, useEffect } from 'react'

const CATEGORIES = [
  'Food', 'Transport', 'Housing', 'Healthcare', 'Entertainment',
  'Shopping', 'Education', 'Utilities', 'Salary', 'Freelance',
  'Investment', 'Other',
]

const EMPTY_FORM = {
  type: 'expense',
  amount: '',
  category: 'Food',
  description: '',
  date: new Date().toISOString().split('T')[0], // today
}

export default function TransactionForm({ initial, onSave, onClose, loading }) {
  const [form, setForm] = useState(EMPTY_FORM)
  const [errors, setErrors] = useState({})

  // Pre-fill the form if editing an existing transaction
  useEffect(() => {
    if (initial) {
      setForm({
        type: initial.type,
        amount: String(initial.amount),
        category: initial.category,
        description: initial.description || '',
        date: initial.date,
      })
    } else {
      setForm(EMPTY_FORM)
    }
  }, [initial])

  function set(field, value) {
    setForm(f => ({ ...f, [field]: value }))
    setErrors(e => ({ ...e, [field]: null }))
  }

  function validate() {
    const errs = {}
    if (!form.amount || isNaN(form.amount) || Number(form.amount) <= 0)
      errs.amount = 'Enter a valid positive amount'
    if (!form.date) errs.date = 'Date is required'
    if (!form.category) errs.category = 'Category is required'
    return errs
  }

  function handleSubmit(e) {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length > 0) { setErrors(errs); return }

    onSave({
      type: form.type,
      amount: parseFloat(form.amount),
      category: form.category,
      description: form.description || null,
      date: form.date,
    })
  }

  return (
    // Backdrop overlay
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
      onClick={e => { if (e.target === e.currentTarget) onClose() }}
    >
      <div className="bg-surface-800 border border-surface-500/40 rounded-2xl shadow-2xl w-full max-w-md">

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-surface-500/30">
          <h2 className="text-lg font-semibold text-white">
            {initial ? 'Edit Transaction' : 'New Transaction'}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-white transition-colors text-xl leading-none"
          >
            ×
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">

          {/* Type toggle */}
          <div>
            <label className="label">Type</label>
            <div className="grid grid-cols-2 gap-2">
              {['expense', 'income'].map(t => (
                <button
                  key={t}
                  type="button"
                  onClick={() => set('type', t)}
                  className={`py-2 rounded-lg text-sm font-semibold border transition-all ${
                    form.type === t
                      ? t === 'income'
                        ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-400'
                        : 'bg-red-500/20 border-red-500/50 text-red-400'
                      : 'border-surface-500 text-gray-500 hover:border-gray-400'
                  }`}
                >
                  {t === 'income' ? '↑ Income' : '↓ Expense'}
                </button>
              ))}
            </div>
          </div>

          {/* Amount */}
          <div>
            <label className="label">Amount (USD)</label>
            <input
              type="number"
              step="0.01"
              min="0.01"
              placeholder="0.00"
              value={form.amount}
              onChange={e => set('amount', e.target.value)}
              className={errors.amount ? 'border-red-500' : ''}
            />
            {errors.amount && <p className="mt-1 text-xs text-red-400">{errors.amount}</p>}
          </div>

          {/* Category */}
          <div>
            <label className="label">Category</label>
            <select value={form.category} onChange={e => set('category', e.target.value)}>
              {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>

          {/* Date */}
          <div>
            <label className="label">Date</label>
            <input
              type="date"
              value={form.date}
              onChange={e => set('date', e.target.value)}
              className={errors.date ? 'border-red-500' : ''}
            />
            {errors.date && <p className="mt-1 text-xs text-red-400">{errors.date}</p>}
          </div>

          {/* Description */}
          <div>
            <label className="label">Description <span className="text-gray-700">(optional)</span></label>
            <input
              type="text"
              placeholder="Add a note…"
              value={form.description}
              onChange={e => set('description', e.target.value)}
            />
          </div>

          {/* Footer */}
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-ghost flex-1">
              Cancel
            </button>
            <button type="submit" disabled={loading} className="btn-primary flex-1">
              {loading ? 'Saving…' : initial ? 'Update' : 'Add Transaction'}
            </button>
          </div>

        </form>
      </div>
    </div>
  )
}
