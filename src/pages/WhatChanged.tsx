import { useCallback, useState, type ReactNode } from 'react'
import { AlertTriangle, ArrowLeft, ArrowRight, ArrowUpRight, Check, CheckCircle2, MessageCircle, Undo2 } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { TODAY, demoEvent, student } from '../data/alex'
import { adviserFollowUp, type Draft } from '../data/drafts'
import type { Suggestion } from '../data/types'
import { useApp, type AppState } from '../state/AppState'
import {
  beforeEvent,
  degreeProgress,
  formatDate,
  getItem,
  getRequest,
  itemStatus,
  openSuggestions,
  pendingItems,
  plannedQuarterOf,
  plannerChecks,
  quarterLabel,
} from '../state/selectors'
import { FollowUpModal } from '../components/FollowUpModal'
import { Badge, StatusBadge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { ProgressRing } from '../components/ui/ProgressRing'
import { SegmentedToggle } from '../components/ui/SegmentedToggle'
import { cx } from '../components/ui/cx'

const school = student.targetSchool
const fundII = getItem('cs-core-211')!.item

function Metrics(s: AppState) {
  const degree = degreeProgress(s, school)
  return {
    degree,
    fundII: itemStatus(s, fundII),
    pending: pendingItems(s, school).length,
    conflicts: plannerChecks(s).conflicts.length,
  }
}

function ChangeRow({ icon, tone, children }: { icon: ReactNode; tone: 'official' | 'suggest' | 'conflict'; children: ReactNode }) {
  return (
    <li
      className={cx(
        'flex gap-3 rounded-xl border p-4',
        tone === 'conflict' ? 'border-2 border-warn-400 bg-warn-50' : tone === 'official' ? 'border-nu-200 bg-white' : 'border-line bg-white',
      )}
    >
      <span
        className={cx(
          'flex h-9 w-9 shrink-0 items-center justify-center rounded-full',
          tone === 'official' && 'bg-nu-600 text-white',
          tone === 'suggest' && 'border-2 border-ink text-ink',
          tone === 'conflict' && 'bg-warn-400 text-warn-900',
        )}
        aria-hidden
      >
        {icon}
      </span>
      <div className="min-w-0 flex-1">{children}</div>
    </li>
  )
}

/** Change Alert — "What changed" (Sketch G, hybrid update per A6 Q3). */
export default function WhatChanged() {
  const { state, dispatch } = useApp()
  const navigate = useNavigate()
  const [view, setView] = useState<'before' | 'after'>('after')
  const [draft, setDraft] = useState<Draft | null>(null)
  const closeDraft = useCallback(() => setDraft(null), [])

  if (!state.eventFired) {
    return (
      <div className="mx-auto max-w-[760px]">
        <h1 className="mb-4 text-[32px] font-bold tracking-tight">What changed</h1>
        <Card className="p-6 text-[16px] text-muted">
          Nothing new since your last visit. When a department decides on one of your requests, the change shows up here and your plan is
          re-checked.
          <p className="mt-3 text-sm">Presenter: open the Demo panel (bottom-left, or press `) and choose “Simulate: CSC148 approved”.</p>
        </Card>
      </div>
    )
  }

  const before = Metrics(beforeEvent(state))
  const after = Metrics(state)
  const shown = view === 'before' ? before : after
  const req = getRequest(state, demoEvent.requestId)!
  const open = openSuggestions(state)
  const openConflicts = open.filter((sg) => sg.isConflict)
  const moveSg = demoEvent.suggestions.find((sg) => sg.kind === 'move')!
  const dropSg = demoEvent.suggestions.find((sg) => sg.kind === 'drop_enrollment')!
  const lastId = state.suggestionHistory.at(-1)
  const lastSg = demoEvent.suggestions.find((sg) => sg.id === lastId)
  const decided = (sg: Suggestion) => state.suggestions[sg.id]

  const summary = openConflicts.length
    ? `${req.from.short} ${req.from.code} approved → ${demoEvent.approvedCourse} is done. ${openConflicts.length} conflict needs your decision.`
    : open.length
      ? `${req.from.short} ${req.from.code} approved → ${demoEvent.approvedCourse} is done. ${open.length} suggestion left to review.`
      : `${req.from.short} ${req.from.code} approved → ${demoEvent.approvedCourse} is done. Nothing left to decide.`

  const suggestionActions = (sg: Suggestion) => {
    const st = decided(sg)
    if (st === 'open')
      return (
        <div className="mt-3 flex flex-wrap gap-2">
          <Button size="sm" variant={sg.isConflict ? 'warn' : 'primary'} onClick={() => dispatch({ type: 'APPLY_SUGGESTION', id: sg.id })}>
            {sg.applyLabel}
          </Button>
          <Button size="sm" variant="secondary" onClick={() => dispatch({ type: 'DISMISS_SUGGESTION', id: sg.id })}>
            {sg.dismissLabel}
          </Button>
        </div>
      )
    const text =
      sg.kind === 'move'
        ? st === 'applied'
          ? `Applied: ${sg.course} is now in ${quarterLabel(plannedQuarterOf(state, sg.course) ?? sg.to!)}.`
          : `Dismissed: ${sg.course} stays in ${quarterLabel(plannedQuarterOf(state, sg.course) ?? sg.from!)}.`
        : st === 'applied'
          ? 'Marked to drop. Remember to drop it in CAESAR before the deadline.'
          : 'Keeping it. The conflict is marked as your choice.'
    return (
      <p className="mt-2 flex items-center gap-1.5 text-sm font-semibold text-nu-700">
        <Check size={16} aria-hidden /> {text}
      </p>
    )
  }

  return (
    <div className="mx-auto max-w-[760px] pb-24 sm:pb-4">
      <Link to="/" className="mb-2 inline-flex items-center gap-1 text-sm font-semibold text-muted hover:text-ink">
        <ArrowLeft size={16} aria-hidden /> Back to progress
      </Link>
      <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
        <h1 className="text-[32px] font-bold leading-tight tracking-tight">What changed</h1>
        <p className="text-[15px] text-muted">{formatDate(TODAY)} · official decision from the {req.dept} dept</p>
      </div>

      {/* Summary + conflict first: only 2/6 read every change in A6 Q3. */}
      <div
        className={cx(
          'mb-4 rounded-xl border-2 p-4',
          openConflicts.length ? 'border-warn-400 bg-warn-50' : 'border-nu-200 bg-nu-50',
        )}
      >
        <p className="flex gap-2 text-[17px] font-bold leading-snug">
          {openConflicts.length ? (
            <AlertTriangle size={22} className="mt-0.5 shrink-0 text-warn-700" aria-hidden />
          ) : (
            <CheckCircle2 size={22} className="mt-0.5 shrink-0 text-nu-600" aria-hidden />
          )}
          {summary}
        </p>
        {openConflicts.map((sg) => (
          <div key={sg.id} className="mt-3 border-t border-warn-200 pt-3 pl-8">
            <p className="text-[15px]">
              <strong>{sg.title}</strong> {sg.why}
            </p>
            {suggestionActions(sg)}
          </div>
        ))}
      </div>

      <Card className="mb-5 p-5">
        <div className="flex flex-wrap items-center gap-5">
          <ProgressRing percent={shown.degree.percent} size={88} stroke={9} />
          <div className="min-w-[200px] flex-1">
            <p className="text-xl font-bold">
              CS degree {before.degree.percent}% → {after.degree.percent}%
            </p>
            <p className="text-[15px] text-muted">
              Plan re-checked {formatDate(TODAY)} · showing <strong className="text-ink">{view === 'before' ? 'before' : 'after'}</strong> the decision
            </p>
          </div>
          <SegmentedToggle
            label="Compare"
            value={view}
            onChange={setView}
            options={[
              { value: 'before', label: 'Before' },
              { value: 'after', label: 'After' },
            ]}
          />
        </div>
        <dl className="mt-4 grid grid-cols-[1fr_auto] gap-x-6 gap-y-2 border-t border-line pt-4 text-[15px]">
          <dt className="text-muted">CS degree requirements complete</dt>
          <dd className="font-semibold">
            {shown.degree.done} of {shown.degree.total}
          </dd>
          <dt className="text-muted">Fundamentals II (COMP_SCI 211)</dt>
          <dd>
            {shown.fundII === 'pending' ? (
              <span className="font-semibold text-warn-700">Pending: CSC148 in review</span>
            ) : (
              <span className="inline-flex items-center gap-2">
                <StatusBadge status={shown.fundII} size="sm" /> <span className="text-sm font-semibold">Official</span>
              </span>
            )}
          </dd>
          <dt className="text-muted">Requirements waiting on a department</dt>
          <dd className="font-semibold">{shown.pending}</dd>
          <dt className="text-muted">Planner conflicts</dt>
          <dd className="font-semibold">{view === 'before' ? before.conflicts : after.conflicts}</dd>
        </dl>
      </Card>

      <h2 className="mb-2 text-xs font-bold uppercase tracking-wider text-muted">{demoEvent.suggestions.length + 1} changes</h2>
      <ul className="mb-4 space-y-3">
        <ChangeRow tone="official" icon={<Check size={20} />}>
          <p className="flex flex-wrap items-center gap-2 text-[16px] font-semibold">
            {demoEvent.approvedCourse} marked complete <span className="text-nu-700">(Official)</span>
            <Badge tone="planned" size="sm">
              Applied automatically
            </Badge>
          </p>
          <p className="mt-1 text-[15px] text-muted">
            {req.context.handledBy} approved {req.from.short} {req.from.code} on {formatDate(req.dates.decided!)}. Official decisions update your record
            automatically. You can't undo them here; contact the department if something looks wrong.
          </p>
        </ChangeRow>
        <ChangeRow tone="suggest" icon={<ArrowUpRight size={20} />}>
          <p className="flex flex-wrap items-center gap-2 text-[16px] font-semibold">
            {moveSg.title}
            <Badge tone="tag" size="sm">
              Suggestion
            </Badge>
          </p>
          <p className="mt-1 text-[15px] text-muted">{moveSg.why}</p>
          {suggestionActions(moveSg)}
        </ChangeRow>
        <ChangeRow tone="conflict" icon={<AlertTriangle size={19} />}>
          <p className="flex flex-wrap items-center gap-2 text-[16px] font-semibold">
            Conflict: {dropSg.title.replace("You're", "you're")}
          </p>
          <p className="mt-1 text-[15px] text-muted">{dropSg.why}</p>
          {suggestionActions(dropSg)}
        </ChangeRow>
      </ul>

      <div className="mb-6 flex flex-wrap items-center gap-3">
        <Button disabled={!open.length} onClick={() => dispatch({ type: 'ACCEPT_ALL' })}>
          Accept all{open.length ? ` (${open.length})` : ''}
        </Button>
        <Button variant="secondary" disabled={!lastSg} onClick={() => dispatch({ type: 'UNDO_SUGGESTION' })}>
          <Undo2 size={17} aria-hidden />
          {lastSg ? `Undo last choice (${lastSg.course})` : 'Undo'}
        </Button>
        <span className="text-sm text-muted">Nothing in your plan moves until you apply it.</span>
      </div>

      <div className="flex flex-col gap-3 max-sm:fixed max-sm:inset-x-0 max-sm:bottom-0 max-sm:z-30 max-sm:border-t max-sm:border-line max-sm:bg-panel max-sm:p-3 sm:flex-row">
        <Button size="lg" className="flex-1" onClick={() => navigate(`/planner?highlight=${encodeURIComponent(moveSg.course)}`)}>
          Review plan <ArrowRight size={18} aria-hidden />
        </Button>
        <Button
          size="lg"
          variant="secondary"
          className="flex-1"
          onClick={() =>
            setDraft(
              adviserFollowUp({
                approvedOn: req.dates.decided!,
                moved214: decided(moveSg) === 'open' ? null : decided(moveSg) === 'applied',
                dropping211: decided(dropSg) === 'open' ? null : decided(dropSg) === 'applied',
              }),
            )
          }
        >
          <MessageCircle size={18} aria-hidden /> Ask an adviser
        </Button>
      </div>

      <FollowUpModal draft={draft} title="Ask an adviser" onClose={closeDraft} />
    </div>
  )
}
