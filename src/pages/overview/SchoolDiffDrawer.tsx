import { schoolNames, student } from '../../data/alex'
import type { RequirementArea } from '../../data/types'
import { useApp } from '../../state/AppState'
import { areasFor, progressOf, schoolDiff } from '../../state/selectors'
import { Drawer } from '../../components/ui/Drawer'
import { cx } from '../../components/ui/cx'

function AreaRow({ area, removed }: { area: RequirementArea; removed?: boolean }) {
  const { state } = useApp()
  const p = progressOf(state, [area])
  return (
    <li
      className={cx(
        'flex items-center justify-between rounded-lg px-3 py-2.5 text-[15px]',
        removed ? 'border border-dashed border-line-strong text-muted' : 'bg-sand-150',
      )}
    >
      <span className={removed ? 'line-through' : 'font-semibold'}>
        {removed ? '−' : '+'} {area.name}
      </span>
      <span className="text-sm">
        {p.done} of {p.total} done{removed ? ' · no longer needed' : ''}
      </span>
    </li>
  )
}

export function SchoolDiffDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const from = student.currentSchool
  const to = student.targetSchool
  const { added, removed } = schoolDiff(from, to)
  const shared = areasFor(to).filter((a) => a.schools.includes(from))
  return (
    <Drawer open={open} onClose={onClose} eyebrow="Differences between schools" title={`${schoolNames[from].short} → ${schoolNames[to].short}`}>
      <p className="mb-5 text-[15px]">
        Switching to McCormick adds <strong>{added.length} requirements</strong> and removes <strong>{removed.length}</strong>. Your majors stay the
        same.
      </p>
      <h3 className="mb-2 font-bold">
        Only in McCormick <span className="font-normal text-muted">(+{added.length})</span>
      </h3>
      <ul className="mb-2 space-y-2">
        {added.map((a) => (
          <AreaRow key={a.id} area={a} />
        ))}
      </ul>
      <p className="mb-6 text-sm text-muted">Courses you've taken are mapped to these as “Assumed” until your school transfer is approved.</p>
      <h3 className="mb-2 font-bold">
        Only in Weinberg <span className="font-normal text-muted">(−{removed.length})</span>
      </h3>
      <ul className="mb-6 space-y-2">
        {removed.map((a) => (
          <AreaRow key={a.id} area={a} removed />
        ))}
      </ul>
      <h3 className="mb-2 font-bold">In both schools</h3>
      <p className="text-[15px] text-muted">{shared.map((a) => a.name).join(' · ')}</p>
    </Drawer>
  )
}
