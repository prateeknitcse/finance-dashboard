import { useMemo } from 'react'
import { useFinance } from '../context/FinanceContext'
import { BALANCE_TREND } from '../data/transactions'

export function useInsights() {
  const { transactions, categoryBreakdown } = useFinance()

  return useMemo(() => {
    // ── Highest spending category ──────────────────────────────────────────
    const topCategory = categoryBreakdown[0] || null

    // ── Monthly comparison (last two months in BALANCE_TREND) ─────────────
    const last  = BALANCE_TREND[BALANCE_TREND.length - 1]
    const prev  = BALANCE_TREND[BALANCE_TREND.length - 2]
    const expenseDelta = last && prev
      ? ((last.expenses - prev.expenses) / prev.expenses) * 100
      : 0
    const incomeDelta = last && prev
      ? ((last.income - prev.income) / prev.income) * 100
      : 0
    const savingsRate = last ? ((last.income - last.expenses) / last.income) * 100 : 0

    // ── Category spending vs previous month (using raw transactions) ───────
    const now   = new Date()
    const thisM = now.getMonth()
    const lastM = thisM === 0 ? 11 : thisM - 1

    const txThisMonth = transactions.filter(t => {
      const d = new Date(t.date)
      return d.getMonth() === thisM && t.type === 'expense'
    })
    const txLastMonth = transactions.filter(t => {
      const d = new Date(t.date)
      return d.getMonth() === lastM && t.type === 'expense'
    })

    const catThisMonth = {}
    txThisMonth.forEach(t => { catThisMonth[t.category] = (catThisMonth[t.category] || 0) + t.amount })
    const catLastMonth = {}
    txLastMonth.forEach(t => { catLastMonth[t.category] = (catLastMonth[t.category] || 0) + t.amount })

    const categoryChanges = Object.entries(catThisMonth)
      .map(([cat, amount]) => {
        const prev = catLastMonth[cat] || 0
        const delta = prev ? ((amount - prev) / prev) * 100 : null
        return { category: cat, amount, prevAmount: prev, delta }
      })
      .filter(c => c.delta !== null)
      .sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta))
      .slice(0, 3)

    // ── Streak: how many months saved more than previous ──────────────────
    let savingStreak = 0
    for (let i = BALANCE_TREND.length - 1; i > 0; i--) {
      if (BALANCE_TREND[i].balance > BALANCE_TREND[i - 1].balance) savingStreak++
      else break
    }

    return {
      topCategory,
      expenseDelta,
      incomeDelta,
      savingsRate,
      categoryChanges,
      savingStreak,
      currentMonth: last?.month || '',
      previousMonth: prev?.month || '',
    }
  }, [transactions, categoryBreakdown])
}
