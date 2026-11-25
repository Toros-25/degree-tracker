import { CalendarClock, CheckCircle2, CircleAlert, History, LifeBuoy, UserRound } from 'lucide-react'
import type { PendingContext as Ctx } from '../data/types'
import { daysBetween, formatDate } from '../state/selectors'
import { Badge } from './ui/Badge'
import { cx } from './ui/cx'

/**
 * The only way to render a Pending status. It never shows a badge alone (A6 Q2):
 * every variant includes who has it, past approvals, typical wait, whether action is needed,
 * and (in the full variant) the backup plan.
 */
export function PendingContext({
  context,
  variant = 'inline',
  label = 'Pending',
  className,
  hide = [],
}: {
  context: Ctx
  variant?: 'compact' | 'line' | 'inline' | 'full'
  label?: string
  className?: string
  /** Full variant only: omit rows already shown right next to it */
  hide?: ('who' | 'wait')[]
}) {
  const { handledBy, pastApprovals, typicalWait, action } = context
  const approvals = `approved ${pastApprovals.approved} of ${pastApprovals.total} times before`

  if (variant === 'compact') {
    return (
      <span data-pending-context className={cx('inline-flex flex-col items-start gap-1', className)}>
        <Badge tone="pending" size="sm">{label}</Badge>
        <span className="text-xs font-medium leading-tight text-warn-700">
          {pastApprovals.approved}/{pastApprovals.total} approved · {typicalWait}
          {action.needed && <strong className="block">Action needed</strong>}
        </span>
      </span>
    )
  }

  if (variant === 'line') {
    return (
      <span data-pending-context className={cx('inline-flex flex-wrap items-center gap-x-2 gap-y-1', className)}>
        <Badge tone="pending" size="sm">{label}</Badge>
        <span className="text-sm font-medium text-warn-700">
          {pastApprovals.approved}/{pastApprovals.total} approved before · {typicalWait} ·{' '}
          {action.needed ? <strong>Action needed</strong> : 'No action needed'}
        </span>
      </span>
    )
  }

  if (variant === 'inline') {
    return (
      <span data-pending-context className={cx('inline-flex flex-wrap items-center gap-x-2 gap-y-1', className)}>
        <Badge tone="pending" size="sm">{label}</Badge>
        <span className="text-sm font-medium text-warn-700">
          {handledBy} · {approvals} · typical wait {typicalWait} ·{' '}
          <span className={action.needed ? 'font-bold' : undefined}>{action.needed ? action.text : 'No action needed'}</span>
        </span>
      </span>
    )
  }

  const elapsed = daysBetween(context.since)
  return (
    <div data-pending-context className={cx('rounded-xl border border-warn-200 bg-warn-50 p-4', className)}>
      <div className="mb-3 flex items-center gap-2">
        <Badge tone="pending">{label}</Badge>
        <span className="text-sm text-warn-700">
          since {formatDate(context.since)} · day {elapsed}
        </span>
      </div>
      <dl className="grid grid-cols-[22px_1fr] gap-x-2 gap-y-3 text-[15px]">
        {!hide.includes('who') && (
          <>
            <UserRound size={18} className="mt-0.5 text-warn-700" aria-hidden />
            <div>
              <dt className="text-xs font-bold uppercase tracking-wide text-muted">Who has it</dt>
              <dd>{handledBy}</dd>
            </div>
          </>
        )}
        <History size={18} className="mt-0.5 text-warn-700" aria-hidden />
        <div>
          <dt className="text-xs font-bold uppercase tracking-wide text-muted">Past decisions</dt>
          <dd>{approvals[0].toUpperCase() + approvals.slice(1)}</dd>
        </div>
        {!hide.includes('wait') && (
          <>
            <CalendarClock size={18} className="mt-0.5 text-warn-700" aria-hidden />
            <div>
              <dt className="text-xs font-bold uppercase tracking-wide text-muted">Typical wait</dt>
              <dd>
                {typicalWait} <span className="text-muted">(it's been {elapsed} days)</span>
              </dd>
            </div>
          </>
        )}
        {action.needed ? (
          <CircleAlert size={18} className="mt-0.5 text-warn-700" aria-hidden />
        ) : (
          <CheckCircle2 size={18} className="mt-0.5 text-nu-600" aria-hidden />
        )}
        <div>
          <dt className="text-xs font-bold uppercase tracking-wide text-muted">Do you need to act?</dt>
          <dd className={action.needed ? 'font-semibold text-warn-700' : undefined}>{action.text}</dd>
        </div>
        <LifeBuoy size={18} className="mt-0.5 text-warn-700" aria-hidden />
        <div>
          <dt className="text-xs font-bold uppercase tracking-wide text-muted">Backup plan</dt>
          <dd>{context.backup}</dd>
        </div>
      </dl>
    </div>
  )
}
