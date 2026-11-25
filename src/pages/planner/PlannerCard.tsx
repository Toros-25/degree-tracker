import { useDraggable } from '@dnd-kit/core'
import type { KeyboardEventHandler, PointerEventHandler } from 'react'
import { AlertTriangle, ArrowRight, GripVertical, Info, Sparkles } from 'lucide-react'
import type { QuarterId, Suggestion } from '../../data/types'
import { getCourse, getItem, isItemToken, itemIdFromToken, tokenName, type Conflict, type PlannerNote } from '../../state/selectors'
import { CourseTag } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { cx } from '../../components/ui/cx'

export const conflictKey = (c: Conflict) => c.id.replace(/[^\w-]+/g, '-')

export interface CardFix {
  token: string
  to: QuarterId
  label: string
}

/** "Humanities · " when the placeholder fills a specific slot whose name differs from the chip. */
function placeholderSlot(token: string) {
  const hit = getItem(itemIdFromToken(token))
  if (!hit) return ''
  const chip = hit.area.chipLabel ?? hit.area.name
  return hit.item.label.startsWith(chip) ? '' : `${hit.item.label} · `
}

/** Visual body shared by the real card and the drag overlay. */
export function CardBody({ token, tag }: { token: string; tag: 'CS' | 'STAT' | 'BOTH' | 'SCHOOL' }) {
  const placeholder = isItemToken(token)
  return (
    <div className="min-w-0">
      <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
        <span className="whitespace-nowrap font-bold leading-tight">{tokenName(token)}</span>
        <CourseTag tag={tag} />
      </div>
      <p className="mt-0.5 text-sm leading-snug text-muted">
        {placeholder ? `${placeholderSlot(token)}course not chosen yet` : getCourse(token)?.title}
      </p>
    </div>
  )
}

export function PlannerCard({
  token,
  quarter,
  tag,
  conflicts,
  fixes,
  notes,
  highlighted,
  activeConflict,
  suggestion,
  onFix,
  onSuggestion,
}: {
  token: string
  quarter: QuarterId
  tag: 'CS' | 'STAT' | 'BOTH' | 'SCHOOL'
  conflicts: Conflict[]
  fixes: (CardFix | null)[]
  notes: PlannerNote[]
  highlighted: boolean
  activeConflict: string | null
  suggestion?: Suggestion
  onFix: (fix: CardFix) => void
  onSuggestion: (id: string, apply: boolean) => void
}) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, isDragging } = useDraggable({ id: token, data: { from: quarter } })
  const hasConflict = conflicts.length > 0
  const placeholder = isItemToken(token)

  return (
    <div
      ref={setNodeRef}
      data-token={token}
      onPointerDown={listeners?.onPointerDown as PointerEventHandler<HTMLDivElement> | undefined}
      className={cx(
        'group relative cursor-grab touch-none rounded-lg border bg-white p-2.5 shadow-sm transition active:cursor-grabbing',
        placeholder && 'border-dashed border-nu-300 bg-nu-50/50',
        hasConflict ? 'border-2 border-warn-400' : !placeholder && 'border-line',
        isDragging && 'opacity-30',
        highlighted && 'animate-pulse-ring ring-2 ring-nu-600',
      )}
    >
      <div className="flex gap-1.5">
        <button
          ref={setActivatorNodeRef}
          {...attributes}
          onKeyDown={listeners?.onKeyDown as KeyboardEventHandler<HTMLButtonElement> | undefined}
          aria-label={`Move ${tokenName(token)}. Press space, then arrow keys, then space to drop.`}
          className="-ml-1 mt-0.5 h-fit rounded text-muted/60 hover:text-ink focus-visible:text-ink"
        >
          <GripVertical size={16} aria-hidden />
        </button>
        <CardBody token={token} tag={tag} />
      </div>

      {conflicts.map((c, i) => {
        const fix = fixes[i]
        const key = conflictKey(c)
        return (
          <div
            key={c.id}
            data-conflict-key={key}
            className={cx('mt-2 rounded-md bg-warn-50 p-2 text-sm', activeConflict === key && 'animate-pulse-ring ring-2 ring-warn-400')}
          >
            <p className="flex gap-1.5 text-warn-900">
              <AlertTriangle size={15} className="mt-0.5 shrink-0 text-warn-700" aria-hidden />
              <span>{c.message}</span>
            </p>
            {fix ? (
              <button
                onPointerDown={(e) => e.stopPropagation()}
                onClick={() => onFix(fix)}
                className="mt-1 inline-flex items-center gap-1 pl-5 text-left font-semibold text-nu-700 underline underline-offset-2"
              >
                {fix.label} <ArrowRight size={14} aria-hidden />
              </button>
            ) : (
              <p className="mt-1 pl-5 text-muted">{c.fix}</p>
            )}
          </div>
        )
      })}

      {notes.map((n) => (
        <p key={n.message} className="mt-2 flex gap-1.5 text-xs italic leading-snug text-muted">
          <Info size={13} className="mt-0.5 shrink-0" aria-hidden />
          {n.message}
        </p>
      ))}

      {suggestion && (
        <div className="mt-2 rounded-md border border-nu-200 bg-nu-50 p-2 text-sm" onPointerDown={(e) => e.stopPropagation()}>
          <p className="flex gap-1.5 font-semibold text-nu-800">
            <Sparkles size={15} className="mt-0.5 shrink-0" aria-hidden />
            Suggestion: {suggestion.title.replace(`${suggestion.course} `, '')}
          </p>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            <Button size="sm" onClick={() => onSuggestion(suggestion.id, true)}>
              {suggestion.applyLabel}
            </Button>
            <Button size="sm" variant="ghost" onClick={() => onSuggestion(suggestion.id, false)}>
              {suggestion.dismissLabel}
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
