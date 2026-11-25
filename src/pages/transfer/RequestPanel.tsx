import { Building2, CheckCircle2, Clock } from 'lucide-react'
import { contacts, programNames } from '../../data/alex'
import type { TransferRequest } from '../../data/types'
import { useApp } from '../../state/AppState'
import { daysBetween, duplicateCourses, followUpAdvice, formatDate, itemStatus, itemsForCourse, requestBadgeLabel } from '../../state/selectors'
import { PendingContext } from '../../components/PendingContext'
import { StatusBadge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { cx } from '../../components/ui/cx'

/** Side panel for the selected request: who has it, timing, what it affects, follow-up (Sketch D). */
export function RequestPanel({
  request: r,
  onFollowUp,
  onDuplicate,
}: {
  request: TransferRequest
  onFollowUp: () => void
  onDuplicate: (code: string) => void
}) {
  const { state } = useApp()
  const contact = contacts.find((c) => c.name === r.context.handledBy)
  const undecided = r.stage !== 'decided'
  const advice = undecided ? followUpAdvice(r) : null
  const dupes = duplicateCourses(state, r)
  const affects = r.to.flatMap((code) => itemsForCourse(code).map((x) => ({ code, ...x })))

  return (
    <aside className="rounded-xl border border-line bg-panel p-5">
      <p className="text-xs font-bold uppercase tracking-wider text-muted">Who's handling this</p>
      <h2 className="mb-4 mt-1 text-lg font-bold leading-snug">
        {r.from.short} {r.from.code} → {r.to.join(' & ')}
      </h2>

      <div className="mb-4 flex items-center gap-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-nu-100 text-nu-700" aria-hidden>
          <Building2 size={22} />
        </span>
        <div className="leading-tight">
          <p className="font-semibold">{contact?.name ?? r.context.handledBy}</p>
          <p className="text-sm text-muted">
            {contact?.role} · {r.dept} dept
          </p>
        </div>
      </div>

      <div className="mb-4 flex items-start gap-3 border-b border-line pb-4">
        <Clock size={20} className="mt-0.5 shrink-0 text-muted" aria-hidden />
        <div>
          <p className="text-sm text-muted">Typical response time</p>
          <p className="text-lg font-bold">{r.context.typicalWait}</p>
          {advice && (
            <>
              <div className="mt-2 h-2 w-56 overflow-hidden rounded-full bg-sand-250" aria-hidden>
                <div
                  className={cx('h-full rounded-full', advice.tone === 'calm' ? 'bg-nu-600' : 'bg-warn-400')}
                  style={{ width: `${Math.min(100, (100 * daysBetween(r.dates.submitted)) / r.context.typicalDays)}%` }}
                />
              </div>
              <p className={cx('mt-1.5 text-sm', advice.tone === 'calm' ? 'text-muted' : 'font-semibold text-warn-700')}>{advice.text}</p>
            </>
          )}
        </div>
      </div>

      <div className="mb-4 space-y-2">
        {undecided && (
          <Button size="lg" className="w-full" onClick={onFollowUp}>
            Send follow-up
          </Button>
        )}
        {dupes.map((code) => (
          <Button key={code} variant="warn" size="lg" className="w-full" onClick={() => onDuplicate(code)}>
            Check {code} with {r.dept}
          </Button>
        ))}
      </div>

      {undecided ? (
        <PendingContext context={r.context} variant="full" label={requestBadgeLabel(r)} hide={['who', 'wait']} className="mb-4" />
      ) : (
        <div className="mb-4 flex gap-3 rounded-xl border border-nu-200 bg-nu-50 p-4 text-[15px]">
          <CheckCircle2 size={20} className="mt-0.5 shrink-0 text-nu-600" aria-hidden />
          <p>
            <strong>
              {r.decision === 'approved' ? 'Approved' : 'Denied'} {formatDate(r.dates.decided!)}.
            </strong>{' '}
            {r.decision === 'approved' ? `${r.to.join(' & ')} now count as Done (Official).` : 'This course counts as general credit only.'}
          </p>
        </div>
      )}

      {affects.length > 0 && (
        <div>
          <p className="mb-2 text-xs font-bold uppercase tracking-wider text-muted">What this affects</p>
          <ul className="space-y-1.5 text-[15px]">
            {affects.map(({ code, item, area }) => {
              const st = itemStatus(state, item)
              return (
                <li key={item.id} className="flex flex-wrap items-center justify-between gap-2">
                  <span>
                    {code} → {area.program === 'school' ? 'School' : programNames[area.program]} · {area.name}
                  </span>
                  {st === 'pending' ? (
                    <span className="text-sm font-semibold text-warn-700">Pending (this request)</span>
                  ) : (
                    <StatusBadge status={st} size="sm" />
                  )}
                </li>
              )
            })}
          </ul>
        </div>
      )}


    </aside>
  )
}
