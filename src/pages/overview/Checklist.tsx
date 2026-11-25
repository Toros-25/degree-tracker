import { Fragment } from 'react'
import { AlertTriangle } from 'lucide-react'
import { schoolNames } from '../../data/alex'
import type { Program, School } from '../../data/types'
import { useApp } from '../../state/AppState'
import {
  areasFor,
  countsForBoth,
  effectiveCertainty,
  hasDuplicateEnrollment,
  itemNote,
  itemStatus,
  progressOf,
} from '../../state/selectors'
import { PendingContext } from '../../components/PendingContext'
import { CourseTag, StatusBadge } from '../../components/ui/Badge'
import { cx } from '../../components/ui/cx'
import type { DrawerTarget } from '../../components/RequirementDrawer'
import { CountsLine } from './SummaryCards'

const certaintyLabel = { official: 'Official', pending: 'Pending', assumed: 'Assumed' }

/** Spreadsheet-style checklist (Sketch A tabs) — same data and selectors as the matrix. */
export function Checklist({ school, onOpen }: { school: School; onOpen: (t: DrawerTarget) => void }) {
  const { state, dispatch } = useApp()
  const { tab, bothOnly } = state.overview
  const both = countsForBoth()
  const degree = school === 'mccormick' ? 'BS, McCormick' : 'BA, Weinberg'
  const tabs: { id: Program; label: string }[] = [
    { id: 'cs', label: `CS (${degree})` },
    { id: 'stat', label: 'Statistics' },
    { id: 'school', label: `School requirements (${schoolNames[school].short})` },
  ]
  const areas = areasFor(school, tab)
  const p = progressOf(state, areas)

  return (
    <div className="rounded-xl border border-line bg-white">
      <div role="tablist" aria-label="Program" className="flex gap-1 border-b border-line px-4 pt-3">
        {tabs.map((t) => (
          <button
            key={t.id}
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => dispatch({ type: 'SET_OVERVIEW', patch: { tab: t.id } })}
            className={cx(
              '-mb-px rounded-t-lg border px-4 py-2 text-[15px] font-semibold',
              tab === t.id ? 'border-line border-b-white bg-white text-ink' : 'border-transparent bg-sand-150 text-muted hover:text-ink',
            )}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div className="px-4 py-3">
        <CountsLine p={p} />
      </div>
      <table className="w-full table-fixed border-collapse text-left text-[15px]">
        <colgroup>
          <col className="w-[22%]" />
          <col className="w-[22%]" />
          <col className="w-[17%]" />
          <col className="w-[10%]" />
          <col />
        </colgroup>
        <thead>
          <tr className="border-y border-line bg-sand-150 text-xs font-bold uppercase tracking-wider text-muted">
            <th className="px-4 py-2.5">Requirement</th>
            <th className="px-3 py-2.5">Course used</th>
            <th className="px-3 py-2.5">Status</th>
            <th className="px-3 py-2.5">Certainty</th>
            <th className="px-3 py-2.5">Notes</th>
          </tr>
        </thead>
        <tbody>
          {areas.map((area) => {
            const ap = progressOf(state, [area])
            return (
              <Fragment key={area.id}>
                <tr className="border-t border-line bg-canvas">
                  <th colSpan={5} scope="rowgroup" className="px-4 py-2 font-bold">
                    {area.name}
                    <span className="ml-2 text-sm font-medium text-muted">
                      {ap.done} of {ap.total} done{ap.pending ? ` · ${ap.pending} pending` : ''}
                    </span>
                  </th>
                </tr>
                {area.items.map((item) => {
                  const status = itemStatus(state, item)
                  const code = item.courseCode
                  const isBoth = !!code && both.includes(code)
                  const pending = status === 'pending' && item.pending
                  return (
                    <tr
                      key={item.id}
                      onClick={() => onOpen({ item, area })}
                      className={cx(
                        'cursor-pointer border-t border-line/70 align-top hover:bg-nu-50/60',
                        pending && 'bg-warn-50 hover:bg-warn-100',
                        bothOnly && !isBoth && 'opacity-30',
                      )}
                    >
                      <td className={cx('px-4 py-2.5', pending && 'border-l-[5px] border-warn-400 pl-3')}>
                        <button className="text-left font-semibold hover:underline" onClick={(e) => (e.stopPropagation(), onOpen({ item, area }))}>
                          {item.label}
                        </button>
                      </td>
                      <td className="px-3 py-2.5">
                        {code ? (
                          <span className="inline-flex items-center gap-2">
                            {code}
                            {isBoth && <CourseTag tag="BOTH" />}
                          </span>
                        ) : (
                          <span className="text-muted">—</span>
                        )}
                      </td>
                      <td className="px-3 py-2.5">
                        {pending ? (
                          <PendingContext context={item.pending!} variant="line" />
                        ) : (
                          <StatusBadge status={status as Exclude<typeof status, 'pending'>} size="sm" />
                        )}
                      </td>
                      <td className="px-3 py-2.5 text-sm">
                        {code && status !== 'not_started' ? (
                          status === 'planned' || status === 'in_progress' ? (
                            <span className="text-muted">Not taken yet</span>
                          ) : (
                            certaintyLabel[effectiveCertainty(state, item)]
                          )
                        ) : (
                          <span className="text-muted">—</span>
                        )}
                      </td>
                      <td className="px-3 py-2.5 text-sm text-muted">
                        {pending ? (
                          <span className="text-warn-700">
                            {item.pending!.handledBy} has it. {item.pending!.backup}
                          </span>
                        ) : (
                          itemNote(state, item)
                        )}
                        {code && hasDuplicateEnrollment(state, code) && (
                          <span className="mt-1 flex items-center gap-1 font-semibold text-warn-700">
                            <AlertTriangle size={14} aria-hidden /> Possible duplicate credit: also enrolled now
                          </span>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </Fragment>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
