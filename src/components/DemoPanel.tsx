import { useEffect, useState } from 'react'
import { FlaskConical, RotateCcw, Zap } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../state/AppState'
import { Button } from './ui/Button'

const jumps = [
  { to: '/', label: 'Overview' },
  { to: '/transfer', label: 'Transfer Credits' },
  { to: '/planner', label: 'Planner' },
  { to: '/changes', label: 'What changed' },
  { to: '/abroad', label: 'Study Abroad' },
]

/** Presenter controls: replaces Wizard-of-Oz from A6. Toggle with the Demo button or the ` key. */
export function DemoPanel() {
  const [open, setOpen] = useState(false)
  const { state, dispatch } = useApp()
  const navigate = useNavigate()

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement
      if (el.closest('input, textarea, [contenteditable="true"]')) return
      if (e.key === '`') {
        e.preventDefault()
        setOpen((o) => !o)
      } else if (e.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const go = (to: string) => {
    navigate(to)
    setOpen(false)
  }

  return (
    <div className="fixed bottom-4 left-4 z-[60] max-sm:bottom-auto max-sm:left-auto max-sm:right-3 max-sm:top-[180px]">
      {open && (
        <div className="animate-fade-in mb-2 w-72 rounded-xl border border-line bg-panel p-4 shadow-2xl" role="dialog" aria-label="Demo controls">
          <p className="mb-3 text-xs font-bold uppercase tracking-wider text-muted">Demo controls</p>
          <div className="flex flex-col gap-2">
            <Button
              variant="primary"
              size="sm"
              disabled={state.eventFired}
              onClick={() => {
                dispatch({ type: 'FIRE_EVENT' })
                setOpen(false)
              }}
            >
              <Zap size={16} aria-hidden />
              {state.eventFired ? 'CSC148 approved (fired)' : 'Simulate: CSC148 approved'}
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                dispatch({ type: 'RESET' })
                go('/')
              }}
            >
              <RotateCcw size={16} aria-hidden />
              Reset demo
            </Button>
          </div>
          <p className="mb-2 mt-4 text-xs font-bold uppercase tracking-wider text-muted">Jump to</p>
          <div className="grid grid-cols-2 gap-1.5">
            {jumps.map((j) => (
              <button
                key={j.to}
                onClick={() => go(j.to)}
                className="rounded-md px-2 py-1.5 text-left text-sm font-medium text-nu-700 hover:bg-nu-50"
              >
                {j.label}
              </button>
            ))}
          </div>
          <p className="mt-3 text-xs text-muted">Press ` to toggle this panel.</p>
        </div>
      )}
      <button
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="inline-flex items-center gap-1.5 rounded-full border border-line bg-panel/90 px-3 py-1.5 text-xs font-semibold text-muted shadow-sm hover:text-ink"
      >
        <FlaskConical size={14} aria-hidden />
        Demo
      </button>
    </div>
  )
}
