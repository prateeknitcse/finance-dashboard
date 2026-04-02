import React, { useState } from 'react'
import { FinanceProvider, useFinance } from './context/FinanceContext'
import Sidebar from './components/layout/Sidebar'
import Topbar from './components/layout/Topbar'
import DashboardPage from './pages/DashboardPage'
import TransactionsPage from './pages/TransactionsPage'
import InsightsPage from './pages/InsightsPage'

function AppShell() {
  const { activeTab } = useFinance()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const pages = {
    dashboard:    <DashboardPage />,
    transactions: <TransactionsPage />,
    insights:     <InsightsPage />,
  }

  return (
    <div className="min-h-screen bg-ink-50 dark:bg-ink-900 transition-colors duration-300">
      {/* Desktop sidebar */}
      <div className="hidden lg:block">
        <Sidebar />
      </div>

      {/* Mobile sidebar overlay */}
      {mobileMenuOpen && (
        <>
          <div
            className="fixed inset-0 z-20 bg-ink-900/40 backdrop-blur-sm lg:hidden"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="lg:hidden">
            <Sidebar />
          </div>
        </>
      )}

      {/* Main content */}
      <div className="lg:pl-64 flex flex-col min-h-screen">
        {/* Mobile topbar */}
        <Topbar
          onMenuToggle={() => setMobileMenuOpen(o => !o)}
          menuOpen={mobileMenuOpen}
        />

        <main className="flex-1 p-4 md:p-6 lg:p-8 max-w-6xl w-full mx-auto">
          {pages[activeTab] || <DashboardPage />}
        </main>

        <footer className="px-6 pb-6 text-center text-xs text-ink-300 dark:text-ink-600">
          Divyanshu Gupta © 2026 · Built with React + Tailwind
        </footer>
      </div>
    </div>
  )
}

export default function App() {
  return (
    <FinanceProvider>
      <AppShell />
    </FinanceProvider>
  )
}
