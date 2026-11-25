import { useDroppable } from '@dnd-kit/core'
import type { ReactNode } from 'react'
import { MAX_UNITS_PER_QUARTER } from '../../data/alex'
import type { Quarter } from '../../data/types'
import { cx } from '../../components/ui/cx'

export function QuarterColumn({
  quarter,
  units,
  overKey,
  activeConflict,
  dragging,
  children,
}: {
  quarter: Quarter
  units: number
  overKey: string | null
  activeConflict: string | null
  dragging: boolean
  children: ReactNode
}) {
  const { setNodeRef, isOver } = useDroppable({ id: quarter.id })
  const over = units > MAX_UNITS_PER_QUARTER
  return (
    <section
      ref={setNodeRef}
      aria-label={`${quarter.label}, ${units} of ${MAX_UNITS_PER_QUARTER} units`}
      className={cx(
        'flex min-h-[380px] flex-col rounded-xl border bg-sand-150/70 p-2 transition-colors',
        isOver ? 'border-2 border-dashed border-nu-600 bg-nu-50' : over ? 'border-2 border-warn-400' : 'border-transparent',
      )}
    >
      <header className="mb-2.5 flex flex-wrap items-baseline justify-between gap-x-2 px-1">
        <h2 className="whitespace-nowrap font-bold">{quarter.label}</h2>
        <span
          data-conflict-key={overKey ?? undefined}
          className={cx(
            'whitespace-nowrap rounded text-sm',
            over ? 'bg-warn-400 px-1.5 font-bold text-warn-900' : 'text-muted',
            overKey && activeConflict === overKey && 'animate-pulse-ring',
          )}
        >
          {units} / {MAX_UNITS_PER_QUARTER} units{over && ' · over limit'}
        </span>
      </header>
      <div className="flex flex-1 flex-col gap-2">
        {children}
        {dragging && (
          <div
            className={cx(
              'flex min-h-[64px] items-center justify-center rounded-lg border-2 border-dashed text-sm font-semibold',
              isOver ? 'border-nu-600 text-nu-700' : 'border-line-strong text-muted',
            )}
          >
            Drop here
          </div>
        )}
      </div>
    </section>
  )
}
