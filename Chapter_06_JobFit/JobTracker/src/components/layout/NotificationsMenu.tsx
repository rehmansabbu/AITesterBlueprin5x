import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Bell, BellRing, CalendarClock, CheckCheck, X } from 'lucide-react'
import { useData } from '../../context/DataContext'
import { relativeDueDate } from '../../utils/date'
import { cn } from '../../utils/format'

export default function NotificationsMenu() {
  const {
    notifications,
    notificationStates,
    unreadCount,
    markNotificationRead,
    dismissNotification,
    markAllNotificationsRead,
  } = useData()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const onClick = (event: MouseEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) setOpen(false)
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onClick)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onClick)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        className="icon-btn relative"
        aria-label={`Notifications${unreadCount > 0 ? `, ${unreadCount} unread` : ''}`}
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
      >
        {unreadCount > 0 ? <BellRing size={18} /> : <Bell size={18} />}
        {unreadCount > 0 && (
          <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[9px] font-bold text-white">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="card absolute right-0 z-50 mt-2 w-80 animate-fade-in overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-200 px-3 py-2.5 dark:border-slate-800">
            <p className="text-sm font-semibold">Notifications</p>
            <button
              type="button"
              className="inline-flex items-center gap-1 text-[11px] font-medium text-indigo-600 hover:underline disabled:opacity-50 dark:text-indigo-400"
              onClick={() => void markAllNotificationsRead()}
              disabled={unreadCount === 0}
            >
              <CheckCheck size={12} /> Mark all read
            </button>
          </div>
          <div className="max-h-96 overflow-y-auto">
            {notifications.length === 0 && (
              <p className="px-3 py-8 text-center text-xs text-slate-400">
                You&apos;re all caught up. Follow-up and interview reminders appear here.
              </p>
            )}
            {notifications.map((notification) => {
              const unread = !notificationStates.find(
                (state) => state.id === notification.id && state.read,
              )
              return (
                <div
                  key={notification.id}
                  className={cn(
                    'group flex gap-2.5 border-b border-slate-100 px-3 py-2.5 last:border-0 dark:border-slate-800',
                    unread && 'bg-indigo-50/40 dark:bg-indigo-500/5',
                  )}
                >
                  <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-300">
                    {notification.type === 'interview' ? (
                      <CalendarClock size={13} />
                    ) : (
                      <Bell size={13} />
                    )}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                      {notification.title}
                    </p>
                    <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                      {notification.body}
                    </p>
                    <div className="mt-1 flex items-center gap-2">
                      <span className="text-[10px] text-slate-400">
                        {relativeDueDate(notification.date)}
                      </span>
                      {notification.jobId && (
                        <button
                          type="button"
                          className="text-[10px] font-medium text-indigo-600 hover:underline dark:text-indigo-400"
                          onClick={() => {
                            setOpen(false)
                            void markNotificationRead(notification.id, true)
                            navigate(`/applications?job=${notification.jobId}`)
                          }}
                        >
                          Open job
                        </button>
                      )}
                      <button
                        type="button"
                        className="text-[10px] font-medium text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                        onClick={() => void markNotificationRead(notification.id, true)}
                      >
                        Mark read
                      </button>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="self-start text-slate-300 opacity-0 transition hover:text-slate-500 group-hover:opacity-100 dark:hover:text-slate-200"
                    aria-label="Dismiss notification"
                    onClick={() => void dismissNotification(notification.id)}
                  >
                    <X size={13} />
                  </button>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
