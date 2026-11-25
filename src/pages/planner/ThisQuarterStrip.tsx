import { AlertTriangle } from 'lucide-react'
import { CURRENT_QUARTER, DROP_DEADLINE, demoEvent, enrolledNow, schoolNames, student } from '../../data/alex'
import { useApp } from '../../state/AppState'
import { areasFor, getCourse, hasDuplicateEnrollment, quarterLabel, transferCredits, type Conflict } from '../../state/selectors'
import { Button } from '../../components/ui/Button'
import { cx } from '../../components/ui/cx'
import { conflictKey } from './PlannerCard'

/** Read-only view of this quarter's enrollment, where duplicate-credit conflicts live. */
export function ThisQuarterStrip({
  conflicts,
  activeConflict,
  onCheck,
}: {
  conflicts: Conflict[]
  activeConflict: string | null
  onCheck: (code: string) => void
}) {
  const { state, dispatch } = useApp()
  const target = student.targetSchool
  const neededForTarget = (code: string) => areasFor(target).some((a) => a.items.some((i) => i.courseCode === code))
  const pendingTransfer = (code: string) => state.requests.find((r) => r.stage !== 'decided' && r.to.includes(code))

  return (
    <section className="mb-4 rounded-xl border border-line bg-white px-4 py-3" aria-label="This quarter">
      <h2 className="mb-2 text-xs font-bold uppercase tracking-wider text-muted">
        This quarter · {quarterLabel(CURRENT_QUARTER)} (enrolled, read-only)
      </h2>
      <ul className="flex flex-wrap gap-3">
        {enrolledNow.map((code) => {
          const dropped = state.droppedEnrollments.includes(code)
          const conflict = conflicts.find((c) => c.kind === 'duplicate' && c.course === code)
          const key = conflict ? conflictKey(conflict) : undefined
          const req = transferCredits(state).get(code)
          const isEventCourse = code === demoEvent.approvedCourse && state.suggestions['drop-211'] === 'open'
          const pending = pendingTransfer(code)
          let note = ''
          if (dropped) note = `Marked to drop. Do it in CAESAR by ${DROP_DEADLINE}.`
          else if (state.keptEnrollments.includes(code)) note = 'Keeping it (your choice)'
          else if (pending) note = `Backup while ${pending.from.short} ${pending.from.code} is in review`
          else if (!neededForTarget(code)) note = `Not needed for ${schoolNames[target].short}`
          return (
            <li
              key={code}
              data-conflict-key={key}
              className={cx(
                'flex min-w-[230px] max-w-[440px] flex-1 flex-col rounded-lg border px-3 py-2',
                conflict ? 'border-2 border-warn-400 bg-warn-50' : 'border-line bg-canvas',
                key && activeConflict === key && 'animate-pulse-ring',
              )}
            >
              <span className={cx('font-bold', dropped && 'text-muted line-through')}>
                {code} <span className="font-normal text-muted">· {getCourse(code)?.title}</span>
              </span>
              {note && <span className="text-sm text-muted">{note}</span>}
              {conflict && hasDuplicateEnrollment(state, code) && req && (
                <>
                  <span className="mt-1 flex gap-1.5 text-sm text-warn-900">
                    <AlertTriangle size={15} className="mt-0.5 shrink-0 text-warn-700" aria-hidden />
                    Possible duplicate credit: {req.from.short} {req.from.code} already counts as {code}.
                  </span>
                  <span className="mt-1.5 flex gap-2 pl-5">
                    {isEventCourse ? (
                      <>
                        <Button size="sm" variant="warn" onClick={() => dispatch({ type: 'APPLY_SUGGESTION', id: 'drop-211' })}>
                          Mark to drop
                        </Button>
                        <Button size="sm" variant="ghost" onClick={() => dispatch({ type: 'DISMISS_SUGGESTION', id: 'drop-211' })}>
                          Keep it
                        </Button>
                      </>
                    ) : (
                      <Button size="sm" variant="secondary" onClick={() => onCheck(code)}>
                        Check with {req.dept}
                      </Button>
                    )}
                  </span>
                </>
              )}
            </li>
          )
        })}
      </ul>
    </section>
  )
}
