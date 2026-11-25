import { useCallback, useState } from 'react'
import { ArrowRight, Layers } from 'lucide-react'
import { TODAY, schoolNames, student } from '../data/alex'
import type { School } from '../data/types'
import { useApp } from '../state/AppState'
import { areaSingular, countsForBoth, formatDate, itemStatus, linksForCourse, schoolDiff } from '../state/selectors'
import { RequirementDrawer, type DrawerTarget } from '../components/RequirementDrawer'
import { StatusLegend } from '../components/StatusLegend'
import { Button } from '../components/ui/Button'
import { SegmentedToggle } from '../components/ui/SegmentedToggle'
import { cx } from '../components/ui/cx'
import { Checklist } from './overview/Checklist'
import { Matrix } from './overview/Matrix'
import { SchoolDiffDrawer } from './overview/SchoolDiffDrawer'
import { SummaryCards } from './overview/SummaryCards'

/** Overview / Progress — N1, N2 · T1, T2 (Sketches A + B + C, A6 Q1 + Q2). */
export default function Overview() {
  const { state, dispatch } = useApp()
  const { view, school, bothOnly } = state.overview
  const [target, setTarget] = useState<DrawerTarget | null>(null)
  const [diffOpen, setDiffOpen] = useState(false)
  const closeDrawer = useCallback(() => setTarget(null), [])
  const closeDiff = useCallback(() => setDiffOpen(false), [])
  const set = (patch: Partial<typeof state.overview>) => dispatch({ type: 'SET_OVERVIEW', patch })

  const diff = schoolDiff(student.currentSchool, student.targetSchool)
  const both = countsForBoth()

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[32px] font-bold leading-tight tracking-tight">Your progress</h1>
          <p className="text-[15px] text-muted">Both majors and both schools in one place · as of {formatDate(TODAY)}, 2026</p>
        </div>
        <div className="flex flex-col items-end gap-1.5">
          <SegmentedToggle<School>
            label="School"
            value={school}
            onChange={(v) => set({ school: v })}
            options={[
              { value: 'weinberg', label: `Current: ${schoolNames.weinberg.short}` },
              { value: 'mccormick', label: `Target: ${schoolNames.mccormick.short}` },
            ]}
          />
          <p className="text-sm text-muted">
            Switching to McCormick adds {diff.added.length} requirements and removes {diff.removed.length}.{' '}
            <button onClick={() => setDiffOpen(true)} className="inline-flex items-center gap-0.5 font-semibold text-nu-700 underline-offset-2 hover:underline">
              See differences <ArrowRight size={14} aria-hidden />
            </button>
          </p>
        </div>
      </div>

      <SummaryCards school={school} onOpen={setTarget} />

      <div className="mb-3 mt-7 flex flex-wrap items-center gap-3">
        <SegmentedToggle
          label="View"
          size="sm"
          value={view}
          onChange={(v) => set({ view: v })}
          options={[
            { value: 'matrix', label: 'Matrix' },
            { value: 'checklist', label: 'Checklist' },
          ]}
        />
        <button
          aria-pressed={bothOnly}
          onClick={() => set({ bothOnly: !bothOnly })}
          className={cx(
            'inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-sm font-semibold transition-colors',
            bothOnly ? 'border-nu-600 bg-nu-600 text-white' : 'border-nu-600 bg-white text-nu-700 hover:bg-nu-50',
          )}
        >
          <Layers size={16} aria-hidden />
          Counts for both majors
          <span className={cx('rounded-full px-1.5 text-xs', bothOnly ? 'bg-white/20' : 'bg-nu-100')}>{both.length}</span>
        </button>
        {bothOnly && (
          <p className="animate-fade-in text-[15px]">
            {both.map((code) => (
              <span key={code}>
                <strong>{code}</strong> counts toward{' '}
                {linksForCourse(code)
                  .map(({ item, area }) => `${areaSingular(area)}${itemStatus(state, item) === 'pending' ? ' (Stats confirmation pending)' : ''}`)
                  .join(' and ')}
                .
              </span>
            ))}{' '}
            <Button variant="ghost" size="sm" onClick={() => set({ bothOnly: false })}>
              Show all
            </Button>
          </p>
        )}
      </div>
      <div className="mb-4">
        <StatusLegend />
      </div>

      {view === 'matrix' ? <Matrix school={school} onOpen={setTarget} /> : <Checklist school={school} onOpen={setTarget} />}

      <RequirementDrawer target={target} school={school} onClose={closeDrawer} />
      <SchoolDiffDrawer open={diffOpen} onClose={closeDiff} />
    </div>
  )
}
