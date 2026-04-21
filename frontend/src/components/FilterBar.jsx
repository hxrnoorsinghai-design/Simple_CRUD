// components/FilterBar.jsx — Transaction filter and search controls
//
// Props:
//   filters  : object  — current filter state
//   onChange : fn      — called with updated filter key/value
//   onExport : fn      — triggered when user clicks Export CSV

const CATEGORIES = [
  'Food', 'Transport', 'Housing', 'Healthcare', 'Entertainment',
  'Shopping', 'Education', 'Utilities', 'Salary', 'Freelance',
  'Investment', 'Other',
]

export default function FilterBar({ filters, onChange, onExport }) {
  return (
    <div className="card mb-6">
      <div className="flex flex-wrap gap-3 items-end">

        {/* Search */}
        <div className="flex-1 min-w-[180px]">
          <label className="label">Search</label>
          <input
            type="text"
            placeholder="Category or description…"
            value={filters.search || ''}
            onChange={e => onChange('search', e.target.value)}
          />
        </div>

        {/* Type filter */}
        <div className="min-w-[130px]">
          <label className="label">Type</label>
          <select value={filters.type || ''} onChange={e => onChange('type', e.target.value)}>
            <option value="">All types</option>
            <option value="income">Income</option>
            <option value="expense">Expense</option>
          </select>
        </div>

        {/* Category filter */}
        <div className="min-w-[150px]">
          <label className="label">Category</label>
          <select value={filters.category || ''} onChange={e => onChange('category', e.target.value)}>
            <option value="">All categories</option>
            {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>

        {/* Date from */}
        <div className="min-w-[140px]">
          <label className="label">From</label>
          <input
            type="date"
            value={filters.date_from || ''}
            onChange={e => onChange('date_from', e.target.value)}
          />
        </div>

        {/* Date to */}
        <div className="min-w-[140px]">
          <label className="label">To</label>
          <input
            type="date"
            value={filters.date_to || ''}
            onChange={e => onChange('date_to', e.target.value)}
          />
        </div>

        {/* Sort */}
        <div className="min-w-[140px]">
          <label className="label">Sort by</label>
          <select
            value={`${filters.sort_by || 'date'}_${filters.order || 'desc'}`}
            onChange={e => {
              const [sort_by, order] = e.target.value.split('_')
              onChange('sort_by', sort_by)
              onChange('order', order)
            }}
          >
            <option value="date_desc">Date (Newest)</option>
            <option value="date_asc">Date (Oldest)</option>
            <option value="amount_desc">Amount (High→Low)</option>
            <option value="amount_asc">Amount (Low→High)</option>
          </select>
        </div>

        {/* Actions */}
        <div className="flex gap-2 self-end">
          <button
            onClick={() => onChange('__reset__', null)}
            className="btn-ghost text-sm px-3 py-2"
          >
            Reset
          </button>
          <button onClick={onExport} className="btn-ghost text-sm px-3 py-2">
            ↓ CSV
          </button>
        </div>

      </div>
    </div>
  )
}
