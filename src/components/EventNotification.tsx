import { useEffect } from 'react'
import { X } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { demoEvent, transferRequests } from '../data/alex'
import { useApp } from '../state/AppState'
import { cx } from './ui/cx'

/**
 * The Change Alert notification (Sketch G). A toast on desktop; under 640px it is styled
 * like a phone push notification. Counts come from the demo event's data.
 */
export function EventNotification() {
  const { state, dispatch } = useApp()
  const navigate = useNavigate()
  const visible = state.eventFired && state.notificationVisible
  // Like a real notification it goes away on its own; the bell in the top bar keeps the way back.
  useEffect(() => {
    if (!visible) return
    const t = window.setTimeout(() => dispatch({ type: 'HIDE_NOTIFICATION' }), 12000)
    return () => window.clearTimeout(t)
  }, [visible, dispatch])
  if (!visible) return null

  const req = transferRequests.find((r) => r.id === demoEvent.requestId)!
  const moves = demoEvent.suggestions.filter((sg) => !sg.isConflict).length
  const conflicts = demoEvent.suggestions.filter((sg) => sg.isConflict).length
  const open = () => {
    dispatch({ type: 'HIDE_NOTIFICATION' })
    navigate('/changes')
  }

  return (
    <div
      role="alert"
      className={cx(
        'animate-fade-in fixed z-[35] rounded-2xl border border-line bg-panel shadow-2xl',
        'right-6 top-20 w-[400px]',
        'max-sm:inset-x-2 max-sm:top-2 max-sm:w-auto max-sm:rounded-3xl max-sm:bg-white/95 max-sm:backdrop-blur',
      )}
    >
      <button onClick={open} className="block w-full px-4 pb-3 pt-3.5 text-left" aria-label="Open what changed">
        <span className="mb-1.5 flex items-center gap-2">
          <span className="flex h-6 w-6 items-center justify-center rounded-md bg-nu-600 text-[10px] font-bold text-white" aria-hidden>
            DT
          </span>
          <span className="font-semibold">Degree Tracker</span>
          <span className="ml-auto mr-6 text-sm text-muted">now</span>
        </span>
        <span className="block text-[15px] leading-snug">
          Your transfer credit for {req.from.short} {req.from.code} was <strong className="text-nu-700">APPROVED</strong> as {demoEvent.approvedCourse}.
          Your plan was updated: 1 official change applied, {moves} suggested move{moves === 1 ? '' : 's'},{' '}
          <strong className="text-warn-700">
            {conflicts} conflict{conflicts === 1 ? '' : 's'} found
          </strong>
          .
        </span>
        <span className="mt-2 block text-sm font-semibold text-nu-700 max-sm:hidden">See what changed →</span>
      </button>
      <button
        onClick={() => dispatch({ type: 'HIDE_NOTIFICATION' })}
        className="absolute right-2.5 top-2.5 rounded-md p-1 text-muted hover:bg-sand-150 hover:text-ink"
        aria-label="Dismiss notification"
      >
        <X size={16} />
      </button>
    </div>
  )
}
