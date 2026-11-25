import { schoolNames } from '../../data/alex'
import type { School } from '../../data/types'
import { useApp } from '../../state/AppState'
import { areaSingular, degreeProgress, pendingItems, programProgress, type Progress } from '../../state/selectors'
import { PendingContext } from '../../components/PendingContext'
import { Card } from '../../components/ui/Card'
import { ProgressRing } from '../../components/ui/ProgressRing'
import type { DrawerTarget } from '../../components/RequirementDrawer'

/** "X of Y complete · N pending · M remaining" with the same colors as Sketch A. */
export function CountsLine({ p }: { p: Progress }) {
  return (
    <p className="text-[15px] leading-snug text-muted">
      <strong className="text-nu-700">
        {p.done} of {p.total} complete
      </strong>
      {' · '}
      <strong className={p.pending ? 'text-warn-700' : undefined}>{p.pending} pending</strong>
      {' · '}
      {p.remaining} remaining
    </p>
  )
}

export function SummaryCards({ school, onOpen }: { school: School; onOpen: (t: DrawerTarget) => void }) {
  const { state } = useApp()
  const degree = degreeProgress(state, school)
  const cs = programProgress(state, 'cs', school)
  const schoolReqs = programProgress(state, 'school', school)
  const stat = programProgress(state, 'stat', school)
  const pending = pendingItems(state, school)

  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_1fr_1.5fr]">
      <Card className="flex items-center gap-4 p-4">
        <ProgressRing percent={degree.percent} size={76} stroke={8} />
        <div>
          <p className="text-lg font-bold">CS degree · {schoolNames[school].short}</p>
          <CountsLine p={degree} />
          <p className="mt-1 text-sm text-muted">
            CS major {cs.done}/{cs.total} · {schoolNames[school].short.split(' ')[0]} requirements {schoolReqs.done}/{schoolReqs.total}
          </p>
        </div>
      </Card>
      <Card className="flex items-center gap-4 p-4">
        <ProgressRing percent={stat.percent} size={76} stroke={8} />
        <div>
          <p className="text-lg font-bold">Statistics · 2nd major</p>
          <CountsLine p={stat} />
        </div>
      </Card>
      <Card className="border-warn-200 px-4 py-3">
        <p className="mb-1 text-lg font-bold">
          Waiting on departments <span className="text-warn-700">· {pending.length} pending</span>
        </p>
        {pending.length === 0 ? (
          <p className="text-[15px] leading-snug text-muted">Nothing pending. Every requirement has an official answer.</p>
        ) : (
          <ul>
            {pending.map(({ item, area }) => (
              <li key={item.id}>
                <button
                  onClick={() => onOpen({ item, area })}
                  className="flex w-full flex-wrap items-center gap-x-3 gap-y-0.5 rounded-md px-1.5 py-1 text-left hover:bg-warn-50"
                >
                  <span className="text-[15px] font-semibold">
                    {item.courseCode} → {areaSingular(area)}
                  </span>
                  <PendingContext context={item.pending!} variant="line" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  )
}
