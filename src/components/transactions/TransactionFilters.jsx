import React from 'react'
import { Search, X, ArrowUpDown } from 'lucide-react'
import { useFinance } from '../../context/FinanceContext'

export default function TransactionFilters() {
  const { filters, setFilter, resetFilters } = useFinance()
  const hasActiveFilters = filters.search || filters.type !== 'all'

  function toggleSort(field) {
    if (filters.sortBy === field) {
      setFilter({ sortOrder: filters.sortOrder === 'desc' ? 'asc' : 'desc' })
    } else {
      setFilter({ sortBy: field, sortOrder: 'desc' })
    }
  }

  return (
    <div className="flex flex-col sm:flex-row gap-3">
      {/* Search */}
      <div className="relative flex-1">
        <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400 pointer-events-none" />
        <input
          type="text"
          placeholder="Search by category or description…"
          value={filters.search}
          onChange={e => setFilter({ search: e.target.value })}
          className="input pl-9"
        />
        {filters.search && (
          <button
            onClick={() => setFilter({ search: '' })}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-400 hover:text-ink-600 dark:hover:text-ink-200"
          >
            <X size={14} />
          </button>
        )}
      </div>

      {/* Type filter */}
      <select
        value={filters.type}
        onChange={e => setFilter({ type: e.target.value })}
        className="select sm:w-40"
      >
        <option value="all">All Types</option>
        <option value="income">Income</option>
        <option value="expense">Expense</option>
      </select>

      {/* Sort buttons */}
      <div className="flex gap-2">
        {['date', 'amount'].map(field => (
          <button
            key={field}
            onClick={() => toggleSort(field)}
            className={`
              inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl border text-sm font-medium transition-all
              ${filters.sortBy === field
                ? 'bg-emerald-50 dark:bg-emerald-900/30 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400'
                : 'bg-white dark:bg-ink-700 border-ink-200 dark:border-ink-600 text-ink-500 dark:text-ink-400 hover:border-ink-300 dark:hover:border-ink-500'
              }
            `}
          >
            <ArrowUpDown size={13} />
            <span className="capitalize">{field}</span>
            {filters.sortBy === field && (
              <span className="text-xs">{filters.sortOrder === 'desc' ? '↓' : '↑'}</span>
            )}
          </button>
        ))}

        {hasActiveFilters && (
          <button onClick={resetFilters} className="btn-secondary">
            <X size={14} />
            Clear
          </button>
        )}
      </div>
    </div>
  )
}
