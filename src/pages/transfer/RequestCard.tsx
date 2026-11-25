import { AlertTriangle, ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { demoEvent } from '../../data/alex'
import type { TransferRequest } from '../../data/types'
import { useApp } from '../../state/AppState'
import { duplicateCourses, requestBadgeLabel } from '../../state/selectors'
import { PendingContext } from '../../components/PendingContext'
import { Badge } from '../../components/ui/Badge'
import { cx } from '../../components/ui/cx'
import { Timeline } from './Timeline'

export function RequestCard({
  request: r,
  selected,
  onSelect,
  onDuplicate,
}: {
  request: TransferRequest
  selected: boolean
  onSelect: () => void
  onDuplicate: (code: string) => void
}) {
  const { state } = useApp()
  const dupes = duplicateCourses(state, r)
  return (
    <article
      className={cx(
        'overflow-hidden rounded-xl border bg-white transition-shadow',
        selected ? 'border-2 border-ink shadow-md' : 'border-line hover:shadow-sm',
      )}
    >
      <button
        onClick={onSelect}
        aria-pressed={selected}
        className="grid w-full grid-cols-[minmax(180px,1fr)_minmax(280px,1.3fr)_170px] items-center gap-4 px-5 py-4 text-left"
      >
        <span>
          <span className="block font-bold leading-snug">
            {r.from.short} {r.from.code} → {r.to.join(' & ')}
          </span>
          <span className="block text-sm text-muted">{r.dept}</span>
        </span>
        <Timeline request={r} />
        <span className="flex justify-end">
          {r.stage === 'decided' ? (
            <Badge tone={r.decision === 'approved' ? 'done' : 'not_started'}>{requestBadgeLabel(r)}</Badge>
          ) : (
            <PendingContext context={r.context} variant="compact" label={requestBadgeLabel(r)} className="items-end text-right" />
          )}
        </span>
      </button>
      {dupes.map((code) => (
        <div key={code} className="flex flex-wrap items-center gap-x-3 gap-y-1 border-t-2 border-warn-400 bg-warn-50 px-5 py-3 text-[15px]">
          <AlertTriangle size={18} className="shrink-0 text-warn-700" aria-hidden />
          <span>
            <strong>Possible duplicate credit:</strong> you're enrolled in {code} this quarter, and {r.from.short} {r.from.code} already counts as {code}.
          </span>
          {code === demoEvent.approvedCourse && state.suggestions['drop-211'] === 'open' ? (
            <Link to="/changes" className="inline-flex items-center gap-1 font-semibold text-nu-700 underline underline-offset-2">
              Drop it or keep it? <ArrowRight size={15} aria-hidden />
            </Link>
          ) : (
            <button onClick={() => onDuplicate(code)} className="inline-flex items-center gap-1 font-semibold text-nu-700 underline underline-offset-2">
              Check with {r.dept} <ArrowRight size={15} aria-hidden />
            </button>
          )}
        </div>
      ))}
    </article>
  )
}
