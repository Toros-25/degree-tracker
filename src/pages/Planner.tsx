import { planSeed, student } from '../data/alex'
import { useApp } from '../state/AppState'
import { plannerChecks, remainingItems } from '../state/selectors'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { PlaceholderNote } from './PlaceholderNote'

export default function Planner() {
  const { state, dispatch } = useApp()
  const { conflicts, notes } = plannerChecks(state)
  const remaining = remainingItems(state, student.targetSchool)
  return (
    <div>
      <h1 className="mb-2 text-[32px] font-bold tracking-tight">Quarter planner</h1>
      <PlaceholderNote stage="Stage 4" />
      <p className="mb-4 text-[15px]">
        Remaining chips: <strong>{remaining.map((r) => r.area.chipLabel ?? r.item.label).join(' · ')}</strong>
      </p>
      <div className="mb-6 grid grid-cols-5 gap-3">
        {planSeed.quarters.map((q) => (
          <Card key={q.id} className="p-3">
            <p className="font-bold">{q.label}</p>
            <p className="mb-2 text-sm text-muted">{(state.placements[q.id] ?? []).length} / 4 units</p>
            <ul className="space-y-1 text-sm">
              {(state.placements[q.id] ?? []).map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </Card>
        ))}
      </div>
      <p className="mb-2 font-bold">
        Graduation check: {conflicts.length} conflict{conflicts.length === 1 ? '' : 's'} to resolve
      </p>
      <ul className="mb-4 list-disc pl-6 text-[15px]">
        {conflicts.map((c) => (
          <li key={c.id}>
            {c.message} <span className="text-muted">Fix: {c.fix}</span>
          </li>
        ))}
      </ul>
      <p className="mb-1 font-semibold text-muted">Assumed notes</p>
      <ul className="mb-4 list-disc pl-6 text-sm text-muted">
        {notes.map((n) => (
          <li key={n.course + n.message}>
            {n.course}: {n.message}
          </li>
        ))}
      </ul>
      <Button variant="secondary" size="sm" disabled={!state.planHistory.length} onClick={() => dispatch({ type: 'UNDO_MOVE' })}>
        Undo last move
      </Button>
    </div>
  )
}
