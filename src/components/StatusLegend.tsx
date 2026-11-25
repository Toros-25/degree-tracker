import { Badge, StatusBadge } from './ui/Badge'

/** Always-visible legend: status vocabulary (text + color) and certainty levels. */
export function StatusLegend({ showCertainty = true }: { showCertainty?: boolean }) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted">
      <span className="text-xs font-bold uppercase tracking-wider">Status</span>
      <StatusBadge status="done" size="sm" />
      <StatusBadge status="in_progress" size="sm" />
      <StatusBadge status="planned" size="sm" />
      {/* Legend entry only — real Pending items always render through <PendingContext>. */}
      <span className="inline-flex items-center gap-1.5">
        <Badge tone="pending" size="sm">Pending</Badge>
        <span>= awaiting a dept.</span>
      </span>
      <StatusBadge status="not_started" size="sm" />
      {showCertainty && (
        <>
          <span className="ml-3 text-xs font-bold uppercase tracking-wider">Certainty</span>
          <span><strong className="text-ink">Official</strong> = on record</span>
          <span><strong className="text-warn-700">Pending</strong> = not decided</span>
          <span><strong className="text-ink">Assumed</strong> = per published rules, unconfirmed</span>
        </>
      )}
    </div>
  )
}
