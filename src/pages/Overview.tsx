import { useState } from 'react'
import { student, schoolNames, requirementAreas } from '../data/alex'
import type { School } from '../data/types'
import { useApp } from '../state/AppState'
import { countsForBoth, degreeProgress, getItem, programProgress, schoolDiff, type Progress } from '../state/selectors'
import { PendingContext } from '../components/PendingContext'
import { StatusLegend } from '../components/StatusLegend'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Drawer } from '../components/ui/Drawer'
import { ProgressRing } from '../components/ui/ProgressRing'
import { SegmentedToggle } from '../components/ui/SegmentedToggle'
import { PlaceholderNote } from './PlaceholderNote'

function summary(p: Progress) {
  return `${p.done} of ${p.total} complete · ${p.pending} pending · ${p.remaining} remaining`
}

export default function Overview() {
  const { state } = useApp()
  const [school, setSchool] = useState<School>(student.targetSchool)
  const [drawer, setDrawer] = useState(false)
  const degree = degreeProgress(state, school)
  const cs = programProgress(state, 'cs', school)
  const stat = programProgress(state, 'stat', school)
  const schoolReqs = programProgress(state, 'school', school)
  const diff = schoolDiff(student.currentSchool, student.targetSchool)
  const statItem = getItem('stat-300-214')!

  return (
    <div>
      <h1 className="mb-2 text-[32px] font-bold tracking-tight">Your progress</h1>
      <PlaceholderNote stage="Stage 2" />

      <div className="mb-6 flex flex-wrap items-center gap-4">
        <SegmentedToggle
          label="School"
          value={school}
          onChange={setSchool}
          options={[
            { value: 'weinberg', label: `Current: ${schoolNames.weinberg.short}` },
            { value: 'mccormick', label: `Target: ${schoolNames.mccormick.short}` },
          ]}
        />
        <p className="text-[15px] text-muted">
          Switching adds {diff.added.length} requirements and removes {diff.removed.length}.
        </p>
      </div>

      <div className="mb-8 grid gap-4 md:grid-cols-3">
        <Card className="flex items-center gap-4 p-5">
          <ProgressRing percent={degree.percent} />
          <div>
            <p className="font-bold">CS degree ({schoolNames[school].short})</p>
            <p className="text-sm text-muted">{summary(degree)}</p>
          </div>
        </Card>
        <Card className="p-5">
          <p className="font-bold">Computer Science major</p>
          <p className="text-sm text-muted">{summary(cs)}</p>
          <p className="mt-3 font-bold">Statistics 2nd major</p>
          <p className="text-sm text-muted">{summary(stat)}</p>
        </Card>
        <Card className="p-5">
          <p className="font-bold">School requirements ({schoolNames[school].short})</p>
          <p className="text-sm text-muted">{summary(schoolReqs)}</p>
          <p className="mt-3 text-sm text-muted">
            Counts for both majors: <strong className="text-ink">{countsForBoth().join(', ')}</strong>
          </p>
          <p className="text-sm text-muted">
            Requirement areas in data: <strong className="text-ink">{requirementAreas.length}</strong>
          </p>
        </Card>
      </div>

      <h2 className="mb-3 text-xl font-bold">Shared components</h2>
      <Card className="space-y-5 p-5">
        <StatusLegend />
        <div>
          <p className="mb-2 text-sm font-semibold text-muted">PendingContext · compact / inline</p>
          <div className="flex flex-wrap items-start gap-8">
            <PendingContext context={statItem.item.pending!} variant="compact" />
            <PendingContext context={statItem.item.pending!} variant="inline" />
          </div>
        </div>
        <div className="flex gap-3">
          <Button onClick={() => setDrawer(true)}>Open drawer (COMP_SCI 214 → Stats)</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="warn">Warn</Button>
        </div>
      </Card>

      <Drawer
        open={drawer}
        onClose={() => setDrawer(false)}
        eyebrow="Selected requirement"
        title="COMP_SCI 214 → Stats 300-level elective"
        footer={<Button variant="secondary" className="w-full">Ask the Stats department</Button>}
      >
        <p className="mb-2 text-sm font-semibold text-muted">Source rule</p>
        <blockquote className="mb-5 rounded-lg bg-sand-150 p-3 text-[15px]">
          {statItem.area.sourceRule.doc}, section “{statItem.area.sourceRule.section}”: {statItem.area.sourceRule.text}
        </blockquote>
        <PendingContext context={statItem.item.pending!} variant="full" />
      </Drawer>
    </div>
  )
}
