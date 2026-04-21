// components/TransactionTable.jsx — Transaction list with edit/delete actions
//
// Props:
//   transactions : array   — list of transaction objects
//   onEdit       : fn(tx)  — called when Edit is clicked
//   onDelete     : fn(id)  — called when Delete is clicked
//   loading      : bool    — shows skeleton when true

function formatCurrency(amount) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount)
}

function formatDate(dateStr) {
  return new Date(dateStr + 'T00:00:00').toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric',
  })
}

// Skeleton row shown while data loads
function SkeletonRow() {
  return (
    <tr>
      {[1,2,3,4,5,6].map(i => (
        <td key={i} className="px-4 py-3">
          <div className="h-4 bg-surface-700 rounded animate-pulse w-3/4" />
        </td>
      ))}
    </tr>
  )
}

export default function TransactionTable({ transactions = [], onEdit, onDelete, loading = false }) {
  return (
    <div className="card p-0 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-surface-500/40 text-left">
              <th className="px-4 py-3 text-gray-500 font-medium">Date</th>
              <th className="px-4 py-3 text-gray-500 font-medium">Type</th>
              <th className="px-4 py-3 text-gray-500 font-medium">Category</th>
              <th className="px-4 py-3 text-gray-500 font-medium">Description</th>
              <th className="px-4 py-3 text-gray-500 font-medium text-right">Amount</th>
              <th className="px-4 py-3 text-gray-500 font-medium text-center">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-surface-500/20">

            {/* Loading state */}
            {loading && Array.from({ length: 5 }).map((_, i) => <SkeletonRow key={i} />)}

            {/* Empty state */}
            {!loading && transactions.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-16 text-center text-gray-600">
                  <div className="text-4xl mb-3">📭</div>
                  <p className="font-medium text-gray-500">No transactions found</p>
                  <p className="text-xs mt-1 text-gray-600">Add one using the button above</p>
                </td>
              </tr>
            )}

            {/* Data rows */}
            {!loading && transactions.map(tx => (
              <tr
                key={tx.id}
                className="hover:bg-surface-700/40 transition-colors duration-150 group"
              >
                <td className="px-4 py-3 text-gray-400">{formatDate(tx.date)}</td>

                <td className="px-4 py-3">
                  <span className={tx.type === 'income' ? 'badge-income' : 'badge-expense'}>
                    {tx.type === 'income' ? '↑' : '↓'} {tx.type}
                  </span>
                </td>

                <td className="px-4 py-3">
                  <span className="px-2 py-0.5 bg-surface-700 rounded text-gray-300 text-xs font-medium">
                    {tx.category}
                  </span>
                </td>

                <td className="px-4 py-3 text-gray-400 max-w-[200px] truncate">
                  {tx.description || <span className="text-gray-700">—</span>}
                </td>

                <td className={`px-4 py-3 font-semibold text-right tabular-nums ${
                  tx.type === 'income' ? 'text-emerald-400' : 'text-red-400'
                }`}>
                  {tx.type === 'income' ? '+' : '-'}{formatCurrency(tx.amount)}
                </td>

                <td className="px-4 py-3">
                  <div className="flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => onEdit(tx)}
                      className="text-xs px-2.5 py-1 rounded-md bg-brand-500/10 hover:bg-brand-500/20 text-brand-400 border border-brand-500/20 transition-colors"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => onDelete(tx.id)}
                      className="btn-danger"
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}

          </tbody>
        </table>
      </div>
    </div>
  )
}
