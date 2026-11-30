import { useState } from 'react'
import { Loader2, TriangleAlert } from 'lucide-react'
import { Outlet } from 'react-router-dom'
import { useData } from '../../context/DataContext'
import Sidebar from './Sidebar'
import Topbar from './Topbar'
import JobForm from '../jobs/JobForm'

export default function Layout() {
  const { loading, error } = useData()
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [quickAdd, setQuickAdd] = useState(false)

  return (
    <div className="flex h-full overflow-hidden bg-slate-50 dark:bg-slate-950">
      <Sidebar
        collapsed={collapsed}
        mobileOpen={mobileOpen}
        onToggleCollapsed={() => setCollapsed((value) => !value)}
        onCloseMobile={() => setMobileOpen(false)}
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar onMenu={() => setMobileOpen(true)} onQuickAdd={() => setQuickAdd(true)} />
        <main className="min-h-0 flex-1 overflow-y-auto">
          {loading ? (
            <div className="flex h-full items-center justify-center gap-2 text-sm text-slate-400">
              <Loader2 size={16} className="animate-spin" />
              Opening your local workspace...
            </div>
          ) : error ? (
            <div className="flex h-full items-center justify-center p-6">
              <div className="card max-w-md p-6 text-center">
                <TriangleAlert className="mx-auto mb-3 text-amber-500" size={28} />
                <p className="text-sm font-semibold">Local storage is unavailable</p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{error}</p>
              </div>
            </div>
          ) : (
            <Outlet />
          )}
        </main>
      </div>
      {quickAdd && <JobForm onClose={() => setQuickAdd(false)} />}
    </div>
  )
}
