import { demoEvent, student } from '../data/alex'
import { useApp } from '../state/AppState'
import { degreeProgress } from '../state/selectors'
import { Card } from '../components/ui/Card'
import { PlaceholderNote } from './PlaceholderNote'

export default function WhatChanged() {
  const { state } = useApp()
  const after = degreeProgress(state, student.targetSchool)
  return (
    <div>
      <h1 className="mb-2 text-[32px] font-bold tracking-tight">What changed</h1>
      <PlaceholderNote stage="Stage 5" />
      {!state.eventFired ? (
        <Card className="p-5 text-[15px] text-muted">Nothing has changed yet. Open the Demo panel (`) and simulate “CSC148 approved”.</Card>
      ) : (
        <Card className="space-y-2 p-5 text-[15px]">
          <p className="font-bold">{demoEvent.notification}</p>
          <p>CS degree now {after.percent}% ({after.done} of {after.total}).</p>
          <ul className="list-disc pl-6">
            {demoEvent.suggestions.map((sg) => (
              <li key={sg.id}>
                {sg.title} — <span className="text-muted">{state.suggestions[sg.id]}</span>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  )
}
