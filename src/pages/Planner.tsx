import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core'
import { AlertTriangle, CheckCircle2, Undo2 } from 'lucide-react'
import { useSearchParams } from 'react-router-dom'
import { demoEvent, planSeed, student } from '../data/alex'
import { duplicateFollowUp, type Draft } from '../data/drafts'
import type { QuarterId } from '../data/types'
import { useApp } from '../state/AppState'
import {
  ITEM_TOKEN,
  conflictFix,
  plannedQuarterOf,
  plannerChecks,
  quarterLabel,
  quarterUnits,
  remainingItems,
  tokenName,
  tokenTag,
  transferCredits,
  unplacedCourses,
} from '../state/selectors'
import { FollowUpModal } from '../components/FollowUpModal'
import { Button } from '../components/ui/Button'
import { useToast } from '../components/ui/Toast'
import { cx } from '../components/ui/cx'
import { CardBody, PlannerCard, conflictKey, type CardFix } from './planner/PlannerCard'
import { QuarterColumn } from './planner/QuarterColumn'
import { RemainingPanel, type ChipSpec } from './planner/RemainingPanel'
import { ThisQuarterStrip } from './planner/ThisQuarterStrip'

const school = student.targetSchool

/** Quarter Planner — T3, T4 (Sketch F). */
export default function Planner() {
  const { state, dispatch } = useApp()
  const [params] = useSearchParams()
  const [activeId, setActiveId] = useState<string | null>(null)
  const [highlight, setHighlight] = useState<string | null>(null)
  const [activeConflict, setActiveConflict] = useState<string | null>(null)
  const [cursor, setCursor] = useState(-1)
  const [draft, setDraft] = useState<Draft | null>(null)
  const [toastEl, showToast] = useToast()
  const closeDraft = useCallback(() => setDraft(null), [])

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }), useSensor(KeyboardSensor))
  const { conflicts, notes } = plannerChecks(state)

  // Remaining chips: placeholder requirements grouped by area, plus required courses not yet placed.
  const chips: ChipSpec[] = useMemo(() => {
    const byArea = new Map<string, ChipSpec>()
    remainingItems(state, school).forEach(({ area }) => {
      const prev = byArea.get(area.id)
      byArea.set(area.id, { id: `chip:${area.id}`, label: area.chipLabel ?? area.name, count: (prev?.count ?? 0) + 1, tag: tokenTag(ITEM_TOKEN + area.items[0].id, school) })
    })
    return [...byArea.values()]
  }, [state])
  const courseChips: ChipSpec[] = unplacedCourses(state, school).map((code) => ({ id: code, label: code, count: 1, tag: tokenTag(code, school) }))

  const resolveToken = (id: string) => {
    if (!id.startsWith('chip:')) return id
    const areaId = id.slice(5)
    const next = remainingItems(state, school).find(({ area }) => area.id === areaId)
    return next ? ITEM_TOKEN + next.item.id : null
  }

  const move = useCallback(
    (token: string, to: QuarterId | null, verb = 'Moved') => {
      const label = to ? `${verb} ${tokenName(token)} → ${quarterLabel(to)}` : `Removed ${tokenName(token)} from the plan`
      dispatch({ type: 'MOVE', token, to, label })
      showToast({ text: label, action: { label: 'Undo', onClick: () => dispatch({ type: 'UNDO_MOVE' }) } })
      setCursor(-1)
    },
    [dispatch, showToast],
  )

  const onDragStart = (e: DragStartEvent) => setActiveId(String(e.active.id))
  const onDragEnd = (e: DragEndEvent) => {
    setActiveId(null)
    if (!e.over) return
    const token = resolveToken(String(e.active.id))
    if (!token) return
    const from = plannedQuarterOf(state, token)
    const target = String(e.over.id)
    if (target === 'remaining') {
      if (from) move(token, null)
      return
    }
    if (target === from) return
    move(token, target as QuarterId, from ? 'Moved' : 'Planned')
  }

  // Undo with ⌘Z / Ctrl+Z.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z' && !(e.target as HTMLElement).closest('input, textarea')) {
        e.preventDefault()
        dispatch({ type: 'UNDO_MOVE' })
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [dispatch])

  // ?highlight=COMP_SCI 214 — scroll to and pulse that card (from the Change Alert / Overview drawer).
  const highlightParam = params.get('highlight')
  useEffect(() => {
    if (!highlightParam) return
    setHighlight(highlightParam)
    const t1 = window.setTimeout(() => document.querySelector(`[data-token="${highlightParam}"]`)?.scrollIntoView({ block: 'center', behavior: 'smooth' }), 50)
    const t2 = window.setTimeout(() => setHighlight(null), 3500)
    return () => (window.clearTimeout(t1), window.clearTimeout(t2))
  }, [highlightParam])

  const jumpToNext = () => {
    if (!conflicts.length) return
    const next = (cursor + 1) % conflicts.length
    setCursor(next)
    const key = conflictKey(conflicts[next])
    setActiveConflict(null)
    window.setTimeout(() => {
      setActiveConflict(key)
      document.querySelector(`[data-conflict-key="${key}"]`)?.scrollIntoView({ block: 'center', behavior: 'smooth' })
    }, 10)
  }

  const onCheck = (code: string) => {
    const req = transferCredits(state).get(code)
    if (req) setDraft(duplicateFollowUp(req, code))
  }

  const openSuggestion = (code: string) =>
    state.eventFired ? demoEvent.suggestions.find((sg) => sg.kind === 'move' && sg.course === code && state.suggestions[sg.id] === 'open') : undefined

  const banner = state.eventFired && state.suggestions['drop-211'] === 'open' ? demoEvent.suggestions.find((sg) => sg.id === 'drop-211')! : null
  const unplannedCount = [...chips, ...courseChips].reduce((n, c) => n + c.count, 0)
  const current = cursor >= 0 ? conflicts[cursor] : null
  const lastMove = state.planHistory.at(-1)

  return (
    <div className="pb-4">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[32px] font-bold leading-tight tracking-tight">Quarter planner</h1>
          <p className="text-[15px] text-muted">
            {quarterLabel(planSeed.quarters[0].id)} → {quarterLabel(planSeed.quarters.at(-1)!.id)} · graduation {student.expectedGrad} · max 4 units per
            quarter · planning for McCormick BS
          </p>
        </div>
        <Button variant="secondary" disabled={!lastMove} onClick={() => dispatch({ type: 'UNDO_MOVE' })} title="Undo (⌘Z)">
          <Undo2 size={18} aria-hidden />
          {lastMove ? `Undo: ${lastMove.label}` : 'Undo last move'}
        </Button>
      </div>

      {banner && (
        <div role="alert" className="animate-fade-in mb-4 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-xl border-2 border-warn-400 bg-warn-50 px-4 py-3">
          <AlertTriangle size={22} className="shrink-0 text-warn-700" aria-hidden />
          <p className="flex-1 text-[15px]">
            <strong>{banner.title}</strong> {banner.why}
          </p>
          <div className="flex gap-2">
            <Button variant="warn" onClick={() => dispatch({ type: 'APPLY_SUGGESTION', id: banner.id })}>
              {banner.applyLabel}
            </Button>
            <Button variant="secondary" onClick={() => dispatch({ type: 'DISMISS_SUGGESTION', id: banner.id })}>
              {banner.dismissLabel}
            </Button>
          </div>
        </div>
      )}

      <ThisQuarterStrip conflicts={conflicts} activeConflict={activeConflict} onCheck={onCheck} />

      <DndContext sensors={sensors} onDragStart={onDragStart} onDragEnd={onDragEnd} onDragCancel={() => setActiveId(null)}>
        <div className="grid items-start gap-3 lg:grid-cols-[190px_1fr] xl:grid-cols-[220px_1fr]">
          <RemainingPanel chips={chips} courses={courseChips} dragging={!!activeId && !activeId.startsWith('chip:') && !courseChips.some((c) => c.id === activeId)} />
          <div className="grid grid-cols-5 gap-2">
            {planSeed.quarters.map((q) => {
              const unitsConflict = conflicts.find((c) => c.kind === 'units' && c.quarter === q.id)
              return (
                <QuarterColumn
                  key={q.id}
                  quarter={q}
                  units={quarterUnits(state, q.id)}
                  overKey={unitsConflict ? conflictKey(unitsConflict) : null}
                  activeConflict={activeConflict}
                  dragging={!!activeId}
                >
                  {(state.placements[q.id] ?? []).map((token) => {
                    const cardConflicts = conflicts.filter((c) => c.course === token && c.quarter === q.id && c.kind !== 'units')
                    return (
                      <PlannerCard
                        key={token}
                        token={token}
                        quarter={q.id}
                        tag={tokenTag(token, school)}
                        conflicts={cardConflicts}
                        fixes={cardConflicts.map((c) => conflictFix(state, c) as CardFix | null)}
                        notes={notes.filter((n) => n.course === token && n.quarter === q.id)}
                        highlighted={highlight === token}
                        activeConflict={activeConflict}
                        suggestion={openSuggestion(token)}
                        onFix={(fix) => move(fix.token, fix.to)}
                        onSuggestion={(id, apply) => dispatch({ type: apply ? 'APPLY_SUGGESTION' : 'DISMISS_SUGGESTION', id })}
                      />
                    )
                  })}
                </QuarterColumn>
              )
            })}
          </div>
        </div>
        <DragOverlay dropAnimation={null}>
          {activeId ? (
            <div className="w-[200px] rotate-2 cursor-grabbing rounded-lg border-2 border-nu-600 bg-white p-3 shadow-2xl">
              {(() => {
                const token = resolveToken(activeId)
                return token ? <CardBody token={token} tag={tokenTag(token, school)} /> : null
              })()}
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>

      <div className="sticky bottom-0 z-20 -mx-6 mt-5 border-t border-line bg-panel/95 px-6 py-3 backdrop-blur">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pl-20">
          <span className="text-xs font-bold uppercase tracking-wider text-muted">Graduation check</span>
          {conflicts.length ? (
            <Button variant="warn" onClick={jumpToNext} aria-describedby="grad-current">
              <AlertTriangle size={18} aria-hidden />
              {conflicts.length} conflict{conflicts.length > 1 ? 's' : ''} to resolve
            </Button>
          ) : (
            <span className="inline-flex items-center gap-2 rounded-lg bg-nu-600 px-4 py-2 font-semibold text-white">
              <CheckCircle2 size={18} aria-hidden /> No conflicts
            </span>
          )}
          <span id="grad-current" className={cx('min-w-0 flex-1 text-[15px]', current ? 'text-ink' : 'text-muted')}>
            {current
              ? `${cursor + 1} of ${conflicts.length}: ${current.message}`
              : conflicts.length
                ? 'Click to jump to each conflict.'
                : `On track for ${student.expectedGrad}.`}
          </span>
          <span className="text-[15px] text-muted">
            {unplannedCount} requirement{unplannedCount === 1 ? '' : 's'} not placed yet (CS, Stats and McCormick)
          </span>
        </div>
      </div>

      {toastEl}
      <FollowUpModal draft={draft} title="Check for duplicate credit" onClose={closeDraft} />
    </div>
  )
}
