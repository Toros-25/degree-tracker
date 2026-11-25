import { useState } from 'react'
import { AlertTriangle, ArrowRight, BookOpen, Layers } from 'lucide-react'
import { Link } from 'react-router-dom'
import { DROP_DEADLINE, assumedExplanation, demoEvent, programNames, schoolNames, student } from '../data/alex'
import { itemFollowUp, requestFollowUp, type Draft } from '../data/drafts'
import type { RequirementArea, RequirementItem, School } from '../data/types'
import { useApp } from '../state/AppState'
import {
  areaSingular,
  countsForBoth,
  courseNote,
  effectiveCertainty,
  getCourse,
  getRequest,
  hasDuplicateEnrollment,
  itemStatus,
  linksForCourse,
  plannedQuarterOf,
  quarterLabel,
  transferCredits,
} from '../state/selectors'
import { FollowUpModal } from './FollowUpModal'
import { PendingContext } from './PendingContext'
import { CourseTag, StatusBadge } from './ui/Badge'
import { Button } from './ui/Button'
import { Drawer } from './ui/Drawer'

export interface DrawerTarget {
  item: RequirementItem
  area: RequirementArea
}

function certaintyText(certainty: 'official' | 'pending' | 'assumed', status: string, hasCourse: boolean) {
  if (!hasCourse) return 'No course assigned yet, so there is nothing to confirm. Any course that meets the rule below will count.'
  if (certainty === 'pending') return 'Pending: a department still has to decide.'
  if (certainty === 'assumed') return `Assumed: ${assumedExplanation}`
  if (status === 'done') return 'Official: the course is on your record, and the rule below says it counts.'
  if (status === 'in_progress') return 'Official rule: it will count once you pass it this quarter.'
  return 'Official rule: the rule below says it counts once you take it.'
}

/** Detail drawer for one requirement: courses used, status, certainty, source rule, and next step. */
export function RequirementDrawer({ target, school, onClose }: { target: DrawerTarget | null; school: School; onClose: () => void }) {
  const { state } = useApp()
  const [draft, setDraft] = useState<Draft | null>(null)
  if (!target) return null

  const { item, area } = target
  const status = itemStatus(state, item)
  const certainty = effectiveCertainty(state, item)
  const code = item.courseCode
  const course = code ? getCourse(code) : undefined
  const isBoth = !!code && countsForBoth().includes(code)
  const otherLinks = code ? linksForCourse(code, item.id) : []
  const pendingRequest = item.pendingRequestId ? getRequest(state, item.pendingRequestId) : undefined
  const planned = code ? plannedQuarterOf(state, code) : undefined
  const duplicate = code && hasDuplicateEnrollment(state, code) ? transferCredits(state).get(code) : undefined

  const scope = area.program === 'school' ? `School requirement · ${schoolNames[school].short}` : `${programNames[area.program]} major`
  const deptName = item.pending?.handledBy.replace(' Undergraduate Office', '') ?? ''

  let action = null
  if (status === 'pending' && item.pending) {
    const make = () =>
      pendingRequest
        ? requestFollowUp(pendingRequest)
        : itemFollowUp(item, areaSingular(area), planned ? quarterLabel(planned) : undefined)
    action = (
      <Button variant="secondary" className="w-full" onClick={() => setDraft(make())}>
        {pendingRequest ? `Send follow-up to ${item.pending.handledBy}` : `Ask the ${deptName} department`}
        <ArrowRight size={18} aria-hidden />
      </Button>
    )
  } else if ((status === 'not_started' || status === 'planned') && !area.schools.includes(student.targetSchool)) {
    action = (
      <p className="text-center text-[15px] text-muted">
        {schoolNames.weinberg.short}-only requirement. You won't need it after your switch to {schoolNames.mccormick.short}, so it isn't in the planner.
      </p>
    )
  } else if (status === 'not_started' || status === 'planned') {
    const to = code ? `/planner?highlight=${encodeURIComponent(code)}` : '/planner'
    action = (
      <Link
        to={to}
        className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-nu-600 bg-white px-4 py-2 font-semibold text-nu-700 hover:bg-nu-50"
      >
        {status === 'planned' ? 'See it in the Planner' : 'Plan this in the Planner'}
        <ArrowRight size={18} aria-hidden />
      </Link>
    )
  }

  return (
    <>
      <Drawer
        open
        onClose={onClose}
        eyebrow={`${scope} · ${area.name}`}
        title={
          code ? (
            <span className="flex flex-col gap-1">
              <span className="inline-flex flex-wrap items-center gap-2">
                {code} → {areaSingular(area)}
                {isBoth && <CourseTag tag="BOTH" />}
              </span>
              {!item.label.startsWith(areaSingular(area)) && <span className="text-[15px] font-medium text-muted">Requirement: {item.label}</span>}
            </span>
          ) : (
            item.label
          )
        }
        footer={action}
      >
        <section className="mb-6">
          <h3 className="mb-2 text-sm font-bold uppercase tracking-wider text-muted">Status</h3>
          {status === 'pending' && item.pending ? (
            <PendingContext context={item.pending} variant="full" />
          ) : (
            <div className="flex flex-wrap items-center gap-3">
              <StatusBadge status={status as Exclude<typeof status, 'pending'>} />
              {code && <span className="text-[15px] text-muted">{courseNote(state, code)}</span>}
            </div>
          )}
        </section>

        {duplicate && (
          <div className="mb-6 flex gap-3 rounded-xl border border-warn-400 bg-warn-50 p-4 text-[15px]">
            <AlertTriangle size={20} className="mt-0.5 shrink-0 text-warn-700" aria-hidden />
            <p>
              <strong>Possible duplicate credit:</strong> you're enrolled in {code} this quarter, and {duplicate.from.short} {duplicate.from.code} already
              counts as {code}.{' '}
              {code === demoEvent.approvedCourse && state.suggestions['drop-211'] === 'open' ? (
                <Link to="/changes" className="font-semibold text-nu-700 underline underline-offset-2">
                  Drop it or keep it? →
                </Link>
              ) : (
                `Check with ${duplicate.dept} before the drop deadline (${DROP_DEADLINE}).`
              )}
            </p>
          </div>
        )}

        <section className="mb-6">
          <h3 className="mb-2 text-sm font-bold uppercase tracking-wider text-muted">Certainty</h3>
          <p className="text-[15px]">{certaintyText(certainty, status, !!code)}</p>
        </section>

        <section className="mb-6">
          <h3 className="mb-2 text-sm font-bold uppercase tracking-wider text-muted">Course used</h3>
          {course ? (
            <div className="rounded-lg border border-line bg-white p-3">
              <p className="font-semibold">
                {course.code} · {course.title}
              </p>
              <p className="text-sm text-muted">{courseNote(state, course.code)}</p>
            </div>
          ) : (
            <p className="text-[15px] text-muted">No course chosen yet. Any course that meets the rule below will count.</p>
          )}
        </section>

        {otherLinks.length > 0 && (
          <section className="mb-6">
            <h3 className="mb-2 flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-muted">
              <Layers size={16} aria-hidden /> Also counts toward
            </h3>
            <ul className="space-y-2">
              {otherLinks.map(({ item: other, area: otherArea }) => {
                const st = itemStatus(state, other)
                return (
                  <li key={other.id} className="flex flex-wrap items-center gap-2 text-[15px]">
                    <span>
                      {otherArea.program === 'school' ? 'School' : programNames[otherArea.program]} · {otherArea.name}
                    </span>
                    {st === 'pending' && other.pending ? (
                      <PendingContext context={other.pending} variant="inline" />
                    ) : (
                      <StatusBadge status={st as Exclude<typeof st, 'pending'>} size="sm" />
                    )}
                  </li>
                )
              })}
            </ul>
          </section>
        )}

        <section>
          <h3 className="mb-2 flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-muted">
            <BookOpen size={16} aria-hidden /> Source rule
          </h3>
          <blockquote className="rounded-lg border-l-4 border-nu-300 bg-sand-150 p-3 text-[15px]">
            <p className="mb-1 text-sm font-semibold text-muted">
              {area.sourceRule.doc} · “{area.sourceRule.section}”
            </p>
            {area.sourceRule.text}
          </blockquote>
        </section>
      </Drawer>
      <FollowUpModal draft={draft} onClose={() => setDraft(null)} />
    </>
  )
}
