import { Bell } from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { student } from '../data/alex'
import { useApp } from '../state/AppState'
import { cx } from './ui/cx'

export const navItems = [
  { to: '/', label: 'Overview' },
  { to: '/transfer', label: 'Transfer Credits' },
  { to: '/planner', label: 'Planner' },
  { to: '/abroad', label: 'Study Abroad' },
]

export function TopBar() {
  const { state } = useApp()
  const openCount = Object.values(state.suggestions).filter((v) => v === 'open').length
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-panel/95 backdrop-blur">
      <div className="mx-auto flex max-w-[1400px] flex-wrap items-center gap-x-8 gap-y-2 px-6 py-3 max-sm:gap-x-3 max-sm:px-4">
        <div className="flex items-center gap-3">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-nu-600 text-sm font-bold text-white" aria-hidden>
            DT
          </span>
          <div className="leading-tight">
            <p className="text-lg font-bold">Degree Tracker</p>
            <p className="text-sm text-muted">
              {student.name}
              <span className="max-sm:hidden"> · {student.programLine}</span>
            </p>
          </div>
        </div>
        <nav className="flex items-center gap-1" aria-label="Main">
          {navItems.map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              end={n.to === '/'}
              className={({ isActive }) =>
                cx(
                  'rounded-lg px-3.5 py-2 text-[15px] font-semibold transition-colors max-sm:px-2.5 max-sm:text-sm',
                  isActive ? 'bg-nu-50 text-nu-700 ring-1 ring-nu-200' : 'text-muted hover:bg-sand-150 hover:text-ink',
                )
              }
            >
              {n.label}
            </NavLink>
          ))}
        </nav>
        {state.eventFired && (
          <NavLink
            to="/changes"
            className="ml-auto inline-flex items-center gap-2 rounded-lg border border-line px-3 py-2 text-[15px] font-semibold text-nu-700 hover:bg-nu-50"
          >
            <Bell size={18} aria-hidden />
            What changed
            {openCount > 0 && (
              <span className="rounded-full bg-warn-400 px-2 py-0.5 text-xs font-bold text-warn-900">{openCount} to review</span>
            )}
          </NavLink>
        )}
      </div>
    </header>
  )
}
