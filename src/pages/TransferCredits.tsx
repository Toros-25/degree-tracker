import { useApp } from '../state/AppState'
import { daysBetween, formatDate } from '../state/selectors'
import { Card } from '../components/ui/Card'
import { PlaceholderNote } from './PlaceholderNote'

const stageLabel = { submitted: 'Submitted', received: 'Received by dept', in_review: 'In review', decided: 'Decided' }

export default function TransferCredits() {
  const { state } = useApp()
  return (
    <div>
      <h1 className="mb-2 text-[32px] font-bold tracking-tight">Transfer credits</h1>
      <PlaceholderNote stage="Stage 3" />
      <div className="space-y-3">
        {state.requests.map((r) => (
          <Card key={r.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
            <div>
              <p className="font-bold">
                {r.from.short} {r.from.code} → {r.to.join(' & ')}
              </p>
              <p className="text-sm text-muted">{r.dept}</p>
            </div>
            <p className="text-[15px]">
              {r.stage === 'decided'
                ? `${r.decision === 'approved' ? 'Approved' : 'Denied'} ${formatDate(r.dates.decided!)}`
                : `${stageLabel[r.stage]} · ${daysBetween(r.dates.submitted)} days`}
              {r.duplicateWarning && <span className="ml-2 font-semibold text-warn-700">· duplicate-credit warning</span>}
            </p>
          </Card>
        ))}
      </div>
    </div>
  )
}
