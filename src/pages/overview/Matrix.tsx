import { Fragment } from 'react'
import { AlertTriangle } from 'lucide-react'
import { programNames, schoolNames } from '../../data/alex'
import type { Program, RequirementArea, RequirementItem, School } from '../../data/types'
import { useApp } from '../../state/AppState'
import {
  areasFor,
  countsForBoth,
  courseNote,
  courseRows,
  effectiveCertainty,
  getCourse,
  hasDuplicateEnrollment,
  itemStatus,
  plannedQuarterOf,
  progressOf,
  quarterLabel,
} from '../../state/selectors'
import { PendingContext } from '../../components/PendingContext'
import { Badge, CourseTag, StatusBadge } from '../../components/ui/Badge'
import { cx } from '../../components/ui/cx'
import type { DrawerTarget } from '../../components/RequirementDrawer'

const groupStyle: Record<Program, string> = {
  cs: 'bg-nu-600 text-white',
  stat: 'bg-sand-250 text-ink',
  school: 'bg-nu-100 text-nu-800',
}

const rowGroupLabel: Record<Program | 'both', string> = {
  both: 'Counts for both majors',
  cs: 'Computer Science courses',
  stat: 'Statistics & math courses',
  school: 'School requirement courses',
}

/** Course × requirement matrix (Sketch C) — the default Overview view per A6 Q1. */
export function Matrix({ school, onOpen }: { school: School; onOpen: (t: DrawerTarget) => void }) {
  const { state } = useApp()
  const bothOnly = state.overview.bothOnly
  const both = countsForBoth()
  const groups: Program[] = ['cs', 'stat', 'school']
  const areasByGroup = groups.map((g) => ({ program: g, areas: areasFor(school, g) }))
  const columns = areasByGroup.flatMap((g) => g.areas)
  // With the filter on, double-counting courses jump to the top so they're visible without scrolling.
  const rows: { code: string; group: Program | 'both' }[] = bothOnly
    ? [...courseRows(school).filter((r) => both.includes(r.code)).map((r) => ({ ...r, group: 'both' as const })), ...courseRows(school).filter((r) => !both.includes(r.code))]
    : courseRows(school)

  const itemIn = (area: RequirementArea, code: string) => area.items.find((i) => i.courseCode === code)

  function renderCell(area: RequirementArea, item?: RequirementItem) {
    if (!item) return <td key={area.id} className="border-l border-line/70" />
    const status = itemStatus(state, item)
    const certainty = effectiveCertainty(state, item)
    const planned = item.courseCode ? plannedQuarterOf(state, item.courseCode) : undefined
    let sub: string | null = null
    if (status === 'planned' && planned) sub = quarterLabel(planned)
    else if (status === 'in_progress') sub = 'This quarter'
    else if (certainty === 'assumed') sub = 'Assumed'
    return (
      <td key={area.id} className={cx('border-l border-line/70 p-1', status === 'pending' && 'bg-warn-100')}>
        <button
          onClick={() => onOpen({ item, area })}
          className="flex w-full flex-col items-start gap-1 rounded-md px-1.5 py-1.5 text-left hover:bg-nu-50 focus-visible:bg-nu-50"
          aria-label={`${item.courseCode} → ${area.name}: ${status.replace('_', ' ')}. Open details`}
        >
          {status === 'pending' && item.pending ? (
            <PendingContext context={item.pending} variant="compact" />
          ) : (
            <>
              <StatusBadge status={status as Exclude<typeof status, 'pending'>} size="sm" />
              {sub && <span className={cx('text-xs leading-tight', certainty === 'assumed' ? 'italic text-muted' : 'text-muted')}>{sub}</span>}
            </>
          )}
        </button>
      </td>
    )
  }

  let lastGroup: Program | 'both' | null = null

  return (
    <div className="overflow-x-auto rounded-xl border border-line bg-white">
      <table className="w-full min-w-[1150px] table-fixed border-collapse text-left">
        <colgroup>
          <col className="w-[250px]" />
          {columns.map((a) => (
            <col key={a.id} />
          ))}
        </colgroup>
        <thead>
          <tr>
            <th rowSpan={2} className="border-b border-line bg-sand-150 px-4 align-bottom text-xs font-bold uppercase tracking-wider text-muted">
              Course
            </th>
            {areasByGroup.map(({ program, areas }) => (
              <th key={program} colSpan={areas.length} className={cx('border-l border-white px-3 py-2 text-center text-[15px] font-bold', groupStyle[program])}>
                {program === 'school' ? `School · ${schoolNames[school].short}` : programNames[program]}
              </th>
            ))}
          </tr>
          <tr>
            {columns.map((a) => {
              const p = progressOf(state, [a])
              const isNew = school === 'mccormick' && !a.schools.includes('weinberg')
              return (
                <th key={a.id} scope="col" className="border-b border-l border-line bg-sand-150 px-2 py-2 align-top">
                  <span className="block text-sm font-semibold leading-tight text-ink" title={a.name}>
                    {a.short ?? a.name}
                  </span>
                  <span className="mt-1 block text-xs font-medium text-muted">
                    {p.done}/{p.total} done
                    {p.pending > 0 && <span className="font-bold text-warn-700"> · {p.pending} pending</span>}
                  </span>
                  {isNew && (
                    <Badge tone="new" size="sm" className="mt-1">
                      New
                    </Badge>
                  )}
                </th>
              )
            })}
          </tr>
        </thead>
        <tbody>
          {rows.map(({ code, group }) => {
            const course = getCourse(code)!
            const isBoth = both.includes(code)
            const cells = columns.map((a) => ({ area: a, item: itemIn(a, code) }))
            const pendingCells = cells.filter((c) => c.item && itemStatus(state, c.item) === 'pending')
            const hasPending = pendingCells.length > 0
            const dimmed = bothOnly && !isBoth
            const duplicate = hasDuplicateEnrollment(state, code)
            const groupRow =
              group !== lastGroup ? (
                <tr key={`g-${group}`}>
                  <td
                    colSpan={columns.length + 1}
                    className={cx(
                      'border-t border-line px-4 py-1.5 text-xs font-bold uppercase tracking-wider',
                      group === 'both' ? 'bg-nu-600 text-white' : 'bg-canvas text-muted',
                      bothOnly && group !== 'both' && 'opacity-40',
                    )}
                  >
                    {rowGroupLabel[group]}
                  </td>
                </tr>
              ) : null
            lastGroup = group
            return (
              <Fragment key={code}>
                {groupRow}
                <tr
                  className={cx(
                    'border-t border-line transition-opacity',
                    hasPending && 'bg-warn-50',
                    dimmed && 'opacity-30',
                    bothOnly && isBoth && 'outline outline-[3px] -outline-offset-[3px] outline-nu-600',
                  )}
                >
                  <th scope="row" className={cx('px-4 py-2 align-top font-normal', hasPending && 'border-l-[5px] border-warn-400 pl-3')}>
                    <span className="flex items-center gap-2">
                      <span className="font-bold">{code}</span>
                      {isBoth && <CourseTag tag="BOTH" />}
                    </span>
                    <span className="line-clamp-2 block text-sm leading-snug text-ink/80" title={course.title}>
                      {course.title}
                    </span>
                    <span className="block text-xs leading-snug text-muted">{courseNote(state, code)}</span>
                    {duplicate && (
                      <span className="mt-0.5 flex items-center gap-1 text-xs font-semibold text-warn-700">
                        <AlertTriangle size={13} aria-hidden /> Possible duplicate credit: also enrolled now
                      </span>
                    )}
                  </th>
                  {cells.map(({ area, item }) => renderCell(area, item))}
                </tr>
                {hasPending && (
                  <tr className={cx('bg-warn-50', dimmed && 'opacity-30', bothOnly && isBoth && 'outline outline-[3px] -outline-offset-[3px] outline-nu-600')}>
                    <td colSpan={columns.length + 1} className="border-l-[5px] border-warn-400 px-4 pb-3 pt-0">
                      {pendingCells.map(({ area, item }) => (
                        <div key={item!.id} className="flex flex-wrap items-center gap-x-2 gap-y-1">
                          <span className="text-sm font-bold">
                            {code} → {area.name}:
                          </span>
                          <PendingContext context={item!.pending!} variant="inline" />
                          <span className="text-sm text-warn-700">{item!.pending!.backup}</span>
                          <button onClick={() => onOpen({ area, item: item! })} className="text-sm font-semibold text-nu-700 underline underline-offset-2">
                            Details
                          </button>
                        </div>
                      ))}
                    </td>
                  </tr>
                )}
              </Fragment>
            )
          })}
          <tr className={cx('border-t-2 border-line-strong bg-sand-150/60', bothOnly && 'opacity-30')}>
            <th scope="row" className="px-4 py-2 align-top font-normal">
              <span className="font-bold">Not started yet</span>
              <span className="block text-xs text-muted">No course chosen</span>
            </th>
            {columns.map((a) => {
              const open = a.items.filter((i) => !i.courseCode && itemStatus(state, i) === 'not_started')
              const planned = a.items.filter((i) => !i.courseCode && itemStatus(state, i) === 'planned')
              if (!open.length && !planned.length) return <td key={a.id} className="border-l border-line/70" />
              const first = open[0] ?? planned[0]
              return (
                <td key={a.id} className="border-l border-line/70 p-1 align-top">
                  <button
                    onClick={() => onOpen({ item: first, area: a })}
                    className="flex w-full flex-col items-start gap-1 rounded-md px-1.5 py-1.5 text-left hover:bg-nu-50"
                  >
                    {open.length > 0 && <StatusBadge status="not_started" size="sm" />}
                    {open.length > 0 && <span className="text-xs leading-tight text-muted">{open.map((i) => i.label).join(', ')}</span>}
                    {planned.length > 0 && (
                      <span className="text-xs leading-tight text-nu-700">
                        {planned.length} placeholder{planned.length > 1 ? 's' : ''} planned
                      </span>
                    )}
                  </button>
                </td>
              )
            })}
          </tr>
        </tbody>
      </table>
    </div>
  )
}
