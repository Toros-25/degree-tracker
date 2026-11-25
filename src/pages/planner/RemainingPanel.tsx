import { useDraggable, useDroppable } from '@dnd-kit/core'
import { GripVertical } from 'lucide-react'
import { cx } from '../../components/ui/cx'
import { CourseTag } from '../../components/ui/Badge'

export interface ChipSpec {
  id: string
  label: string
  count: number
  tag: 'CS' | 'STAT' | 'BOTH' | 'SCHOOL'
}

function Chip({ chip }: { chip: ChipSpec }) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({ id: chip.id })
  return (
    <button
      ref={setNodeRef}
      {...attributes}
      {...listeners}
      aria-label={`Drag ${chip.label} into a quarter`}
      className={cx(
        'flex w-full touch-none items-center gap-2 rounded-lg border border-line-strong bg-white px-2.5 py-2.5 text-left text-[15px] font-semibold shadow-sm hover:border-nu-600',
        'cursor-grab active:cursor-grabbing',
        isDragging && 'opacity-30',
      )}
    >
      <GripVertical size={16} className="shrink-0 text-muted" aria-hidden />
      <span className="flex-1">
        {chip.label}
        {chip.count > 1 && <span className="text-muted"> ×{chip.count}</span>}
      </span>
      <CourseTag tag={chip.tag} />
    </button>
  )
}

/** Left column: what's still unplanned (Sketch F). Also a drop target to un-plan a card. */
export function RemainingPanel({ chips, courses, dragging }: { chips: ChipSpec[]; courses: ChipSpec[]; dragging: boolean }) {
  const { setNodeRef, isOver } = useDroppable({ id: 'remaining' })
  const total = [...chips, ...courses].reduce((n, c) => n + c.count, 0)
  return (
    <aside
      ref={setNodeRef}
      className={cx('rounded-xl border bg-white p-3', isOver ? 'border-2 border-dashed border-nu-600 bg-nu-50' : 'border-line')}
    >
      <h2 className="mb-1 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-muted">
        Remaining requirements
        <span className="rounded-full bg-ink px-2 py-0.5 text-[11px] text-white">{total}</span>
      </h2>
      <p className="mb-3 text-sm text-muted">Drag a chip into a quarter to plan it.</p>
      {total === 0 && <p className="text-[15px] font-semibold text-nu-700">Everything is planned ✓</p>}
      <div className="space-y-2">
        {courses.map((c) => (
          <Chip key={c.id} chip={c} />
        ))}
        {chips.map((c) => (
          <Chip key={c.id} chip={c} />
        ))}
      </div>
      {dragging && <p className="mt-3 text-center text-sm text-muted">Drop here to remove from plan</p>}
    </aside>
  )
}
