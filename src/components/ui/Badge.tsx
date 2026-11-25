import type { ReactNode } from 'react'
import type { ReqStatus } from '../../data/types'
import { cx } from './cx'

export type BadgeTone =
  | 'done'
  | 'in_progress'
  | 'planned'
  | 'pending'
  | 'not_started'
  | 'pendingOutline'
  | 'tag'
  | 'tagStrong'
  | 'new'

const toneClass: Record<BadgeTone, string> = {
  done: 'bg-nu-600 text-white border-nu-600',
  in_progress: 'bg-white text-nu-700 border-nu-600',
  planned: 'bg-nu-50 text-nu-700 border-nu-200',
  // Solid orange with dark text (white on #E8842C fails WCAG AA).
  pending: 'bg-warn-400 text-warn-900 border-warn-400',
  pendingOutline: 'bg-warn-50 text-warn-700 border-warn-400',
  not_started: 'bg-sand-150 text-sand-600 border-sand-250',
  tag: 'bg-white text-sand-600 border-line-strong',
  tagStrong: 'bg-ink text-white border-ink',
  new: 'bg-white text-nu-700 border-nu-600',
}

/** Low-level pill. For requirement statuses use StatusBadge / PendingContext instead. */
export function Badge({
  tone,
  children,
  size = 'md',
  className,
}: {
  tone: BadgeTone
  children: ReactNode
  size?: 'sm' | 'md'
  className?: string
}) {
  return (
    <span
      className={cx(
        'inline-flex items-center gap-1 whitespace-nowrap rounded-full border font-semibold leading-none',
        size === 'sm' ? 'px-2 py-1 text-xs' : 'px-2.5 py-1.5 text-sm',
        toneClass[tone],
        className,
      )}
    >
      {children}
    </span>
  )
}

export const statusLabel: Record<ReqStatus, string> = {
  done: 'Done',
  in_progress: 'In progress',
  planned: 'Planned',
  pending: 'Pending',
  not_started: 'Not started',
}

/**
 * Status badge for every status except Pending.
 * Pending must go through <PendingContext>, which always shows who/when/what-next (A6 Q2).
 */
export function StatusBadge({
  status,
  size,
  suffix,
}: {
  status: Exclude<ReqStatus, 'pending'>
  size?: 'sm' | 'md'
  suffix?: string
}) {
  return (
    <Badge tone={status} size={size}>
      {statusLabel[status]}
      {suffix && <span className="font-medium opacity-90">· {suffix}</span>}
    </Badge>
  )
}

/** Small uppercase course tag (CS / STAT / BOTH). */
export function CourseTag({ tag }: { tag: 'CS' | 'STAT' | 'BOTH' | 'SCHOOL' }) {
  return (
    <span
      className={cx(
        'rounded border px-1.5 py-0.5 text-[11px] font-bold tracking-wide',
        tag === 'BOTH' ? 'border-ink bg-ink text-white' : 'border-line-strong bg-white text-sand-600',
      )}
    >
      {tag}
    </span>
  )
}
