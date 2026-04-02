import React, { createContext, useContext, useReducer, useEffect, useCallback } from 'react'
import { INITIAL_TRANSACTIONS } from '../data/transactions'

// ─── Initial State ────────────────────────────────────────────────────────────

const STORAGE_KEY = 'finflow_state'

const getInitialState = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) {
      const parsed = JSON.parse(saved)
      return { ...defaultState, ...parsed }
    }
  } catch (_) { /* ignore */ }
  return defaultState
}

const defaultState = {
  transactions: INITIAL_TRANSACTIONS,
  role: 'admin',
  darkMode: false,
  activeTab: 'dashboard',
  filters: {
    search: '',
    type: 'all',
    sortBy: 'date',
    sortOrder: 'desc',
  },
}

// ─── Reducer ─────────────────────────────────────────────────────────────────

function reducer(state, action) {
  switch (action.type) {
    case 'SET_ROLE':
      return { ...state, role: action.payload }

    case 'TOGGLE_DARK_MODE':
      return { ...state, darkMode: !state.darkMode }

    case 'SET_ACTIVE_TAB':
      return { ...state, activeTab: action.payload }

    case 'SET_FILTER':
      return { ...state, filters: { ...state.filters, ...action.payload } }

    case 'ADD_TRANSACTION': {
      const newTx = { ...action.payload, id: Date.now().toString() }
      return { ...state, transactions: [newTx, ...state.transactions] }
    }

    case 'UPDATE_TRANSACTION':
      return {
        ...state,
        transactions: state.transactions.map(t =>
          t.id === action.payload.id ? { ...t, ...action.payload } : t
        ),
      }

    case 'DELETE_TRANSACTION':
      return {
        ...state,
        transactions: state.transactions.filter(t => t.id !== action.payload),
      }

    case 'RESET_FILTERS':
      return { ...state, filters: defaultState.filters }

    default:
      return state
  }
}

// ─── Context ─────────────────────────────────────────────────────────────────

const FinanceContext = createContext(null)

export function FinanceProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, undefined, getInitialState)

  // Persist to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch (_) { /* ignore */ }
  }, [state])

  // Dark mode class on <html>
  useEffect(() => {
    document.documentElement.classList.toggle('dark', state.darkMode)
  }, [state.darkMode])

  // ── Action creators ──────────────────────────────────────────────────────

  const setRole          = useCallback(role => dispatch({ type: 'SET_ROLE', payload: role }), [])
  const toggleDarkMode   = useCallback(() => dispatch({ type: 'TOGGLE_DARK_MODE' }), [])
  const setActiveTab     = useCallback(tab => dispatch({ type: 'SET_ACTIVE_TAB', payload: tab }), [])
  const setFilter        = useCallback(f => dispatch({ type: 'SET_FILTER', payload: f }), [])
  const resetFilters     = useCallback(() => dispatch({ type: 'RESET_FILTERS' }), [])
  const addTransaction   = useCallback(tx => dispatch({ type: 'ADD_TRANSACTION', payload: tx }), [])
  const updateTransaction = useCallback(tx => dispatch({ type: 'UPDATE_TRANSACTION', payload: tx }), [])
  const deleteTransaction = useCallback(id => dispatch({ type: 'DELETE_TRANSACTION', payload: id }), [])

  // ── Derived data ─────────────────────────────────────────────────────────

  const filteredTransactions = React.useMemo(() => {
    let list = [...state.transactions]

    if (state.filters.search) {
      const q = state.filters.search.toLowerCase()
      list = list.filter(t =>
        t.category.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q)
      )
    }

    if (state.filters.type !== 'all') {
      list = list.filter(t => t.type === state.filters.type)
    }

    list.sort((a, b) => {
      let cmp = 0
      if (state.filters.sortBy === 'date') {
        cmp = new Date(a.date) - new Date(b.date)
      } else if (state.filters.sortBy === 'amount') {
        cmp = a.amount - b.amount
      }
      return state.filters.sortOrder === 'desc' ? -cmp : cmp
    })

    return list
  }, [state.transactions, state.filters])

  const summary = React.useMemo(() => {
    const income   = state.transactions.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0)
    const expenses = state.transactions.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0)
    return { income, expenses, balance: income - expenses }
  }, [state.transactions])

  const categoryBreakdown = React.useMemo(() => {
    const map = {}
    state.transactions
      .filter(t => t.type === 'expense')
      .forEach(t => { map[t.category] = (map[t.category] || 0) + t.amount })
    return Object.entries(map)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
  }, [state.transactions])

  const value = {
    ...state,
    filteredTransactions,
    summary,
    categoryBreakdown,
    // actions
    setRole,
    toggleDarkMode,
    setActiveTab,
    setFilter,
    resetFilters,
    addTransaction,
    updateTransaction,
    deleteTransaction,
  }

  return <FinanceContext.Provider value={value}>{children}</FinanceContext.Provider>
}

export function useFinance() {
  const ctx = useContext(FinanceContext)
  if (!ctx) throw new Error('useFinance must be used inside FinanceProvider')
  return ctx
}
