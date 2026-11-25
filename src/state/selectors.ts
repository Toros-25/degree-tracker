// Pure derivations from AppState. Components never hard-code counts — they call these.

import {
  CURRENT_QUARTER,
  MAX_UNITS_PER_QUARTER,
  TODAY,
  completions,
  courses,
  demoEvent,
  enrolledNow,
  quarters,
  requirementAreas,
  student,
  transferRequests as seedRequests,
} from '../data/alex'
import type {
  AbroadCourse,
  AbroadProgram,
  Certainty,
  Course,
  CourseTag,
  Program,
  QuarterId,
  ReqStatus,
  RequirementArea,
  RequirementItem,
  School,
  TransferRequest,
} from '../data/types'
import type { AppState } from './AppState'

// ---------------------------------------------------------------- lookups

const courseMap = new Map(courses.map((c) => [c.code, c]))
export const getCourse = (code: string): Course | undefined => courseMap.get(code)

const itemMap = new Map<string, { item: RequirementItem; area: RequirementArea }>()
requirementAreas.forEach((area) => area.items.forEach((item) => itemMap.set(item.id, { item, area })))
export const getItem = (id: string) => itemMap.get(id)

export const quarterIndex = (id: QuarterId | string) => quarters.findIndex((q) => q.id === id)
export const quarterLabel = (id: QuarterId | string) => quarters.find((q) => q.id === id)?.label ?? id

export const ITEM_TOKEN = 'item:'
export const isItemToken = (token: string) => token.startsWith(ITEM_TOKEN)
export const itemIdFromToken = (token: string) => token.slice(ITEM_TOKEN.length)

export function daysBetween(fromIso: string, toIso: string = TODAY) {
  const ms = new Date(toIso + 'T12:00:00').getTime() - new Date(fromIso + 'T12:00:00').getTime()
  return Math.round(ms / 86_400_000)
}

export function formatDate(iso: string) {
  return new Date(iso + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

// ---------------------------------------------------------------- requests & courses

export const getRequest = (s: AppState, id: string) => s.requests.find((r) => r.id === id)

export const isApproved = (r: TransferRequest | undefined) => r?.stage === 'decided' && r.decision === 'approved'

/** Map of course code → approved transfer request that covers it. */
export function transferCredits(s: AppState) {
  const map = new Map<string, TransferRequest>()
  s.requests.filter(isApproved).forEach((r) => r.to.forEach((code) => map.set(code, r)))
  return map
}

export function isCourseDone(s: AppState, code: string) {
  return completions.some((c) => c.code === code) || transferCredits(s).has(code)
}

/** How the course was completed, for drawer copy. */
export function completionSource(s: AppState, code: string) {
  const nu = completions.find((c) => c.code === code)
  if (nu && nu.via.kind === 'nu') return `Completed ${quarterLabel(nu.via.quarter)}`
  const req = transferCredits(s).get(code)
  if (req) return `Transfer · ${req.from.short} ${req.from.code} (approved ${formatDate(req.dates.decided!)})`
  return null
}

export function isEnrolledNow(s: AppState, code: string) {
  return enrolledNow.includes(code) && !s.droppedEnrollments.includes(code)
}

/** Quarter a course code or item token is placed in, if any. */
export function plannedQuarterOf(s: AppState, token: string): QuarterId | undefined {
  for (const [q, list] of Object.entries(s.placements)) if (list.includes(token)) return q as QuarterId
  return undefined
}

// ---------------------------------------------------------------- requirement status

export function effectiveCertainty(s: AppState, item: RequirementItem): Certainty {
  if (item.pendingRequestId) {
    const req = getRequest(s, item.pendingRequestId)
    return req?.stage === 'decided' ? 'official' : 'pending'
  }
  return item.certainty ?? 'official'
}

export function itemStatus(s: AppState, item: RequirementItem): ReqStatus {
  if (effectiveCertainty(s, item) === 'pending') return 'pending'
  const code = item.courseCode
  if (code) {
    if (isCourseDone(s, code)) return 'done'
    if (isEnrolledNow(s, code)) return 'in_progress'
    if (plannedQuarterOf(s, code)) return 'planned'
    return 'not_started'
  }
  return plannedQuarterOf(s, ITEM_TOKEN + item.id) ? 'planned' : 'not_started'
}

/** "Tech elective" for "Tech electives"; unchanged when the name is already singular. */
export const areaSingular = (a: RequirementArea) => a.singular ?? a.name

export const areasFor = (school: School, program?: Program) =>
  requirementAreas.filter((a) => a.schools.includes(school) && (!program || a.program === program))

export interface Progress {
  total: number
  done: number
  pending: number
  inProgress: number
  planned: number
  notStarted: number
  /** not done and not pending (Sketch A definition) */
  remaining: number
  percent: number
}

export function progressOf(s: AppState, areas: RequirementArea[]): Progress {
  const statuses = areas.flatMap((a) => a.items.map((i) => itemStatus(s, i)))
  const count = (st: ReqStatus) => statuses.filter((x) => x === st).length
  const total = statuses.length
  const done = count('done')
  const pending = count('pending')
  return {
    total,
    done,
    pending,
    inProgress: count('in_progress'),
    planned: count('planned'),
    notStarted: count('not_started'),
    remaining: total - done - pending,
    percent: total ? Math.round((done / total) * 100) : 0,
  }
}

export const programProgress = (s: AppState, program: Program, school: School) =>
  progressOf(s, areasFor(school, program))

/** "CS degree" = CS major + that school's requirements (the ring metric). */
export const degreeProgress = (s: AppState, school: School) =>
  progressOf(s, areasFor(school).filter((a) => a.program !== 'stat'))

/** Area-level difference when switching from current to target school. */
export function schoolDiff(from: School, to: School) {
  const added = requirementAreas.filter((a) => a.schools.includes(to) && !a.schools.includes(from))
  const removed = requirementAreas.filter((a) => a.schools.includes(from) && !a.schools.includes(to))
  return { added, removed }
}

/** Course codes linked to requirements in both the CS and the Statistics majors. */
export function countsForBoth(): string[] {
  const codesIn = (p: Program) =>
    new Set(requirementAreas.filter((a) => a.program === p).flatMap((a) => a.items.map((i) => i.courseCode).filter(Boolean)))
  const cs = codesIn('cs')
  return [...codesIn('stat')].filter((c): c is string => !!c && cs.has(c))
}

export function itemsForCourse(code: string) {
  return requirementAreas.flatMap((area) => area.items.filter((i) => i.courseCode === code).map((item) => ({ item, area })))
}

// ---------------------------------------------------------------- planner checks

export type ConflictKind = 'prereq' | 'term' | 'units' | 'duplicate'

export interface Conflict {
  id: string
  kind: ConflictKind
  course?: string
  quarter: QuarterId
  message: string
  fix: string
}

export interface PlannerNote {
  course: string
  quarter: QuarterId
  message: string
}

function placedUnits(token: string) {
  return isItemToken(token) ? 1 : (getCourse(token)?.units ?? 1)
}

/** Planner warnings (conflicts) plus non-blocking "Assumed" notes. */
export function plannerChecks(s: AppState): { conflicts: Conflict[]; notes: PlannerNote[] } {
  const conflicts: Conflict[] = []
  const notes: PlannerNote[] = []

  // Duplicate credit: enrolled now in a course already covered by approved transfer credit.
  const credits = transferCredits(s)
  enrolledNow.forEach((code) => {
    const req = credits.get(code)
    if (!req || !isEnrolledNow(s, code) || s.keptEnrollments.includes(code)) return
    conflicts.push({
      id: `duplicate:${code}`,
      kind: 'duplicate',
      course: code,
      quarter: CURRENT_QUARTER,
      message: `Possible duplicate credit: you're enrolled in ${code} this quarter, and ${req.from.short} ${req.from.code} already counts as ${code}.`,
      fix: code === demoEvent.approvedCourse ? 'Drop it?' : `Check with ${req.dept}`,
    })
  })

  for (const [qid, tokens] of Object.entries(s.placements) as [QuarterId, string[]][]) {
    const q = quarters.find((x) => x.id === qid)!
    const units = tokens.reduce((sum, t) => sum + placedUnits(t), 0)
    if (units > MAX_UNITS_PER_QUARTER) {
      conflicts.push({
        id: `units:${qid}`,
        kind: 'units',
        quarter: qid,
        message: `${q.label} has ${units} units — the limit is ${MAX_UNITS_PER_QUARTER}.`,
        fix: 'Move a course to a lighter quarter',
      })
    }
    tokens.forEach((token) => {
      if (isItemToken(token)) return
      const course = getCourse(token)
      if (!course) return
      if (!course.offered.includes(q.term)) {
        conflicts.push({
          id: `term:${token}`,
          kind: 'term',
          course: token,
          quarter: qid,
          message: `${token} is usually offered ${course.offered.join('/')} only.`,
          fix: `Move to a ${course.offered.join(' or ')} quarter`,
        })
      }
      course.prereqs.forEach((p) => {
        if (isCourseDone(s, p)) return
        if (isEnrolledNow(s, p)) {
          notes.push({ course: token, quarter: qid, message: `Assumes you pass ${p} this quarter (Assumed).` })
          return
        }
        const pendingReq = s.requests.find((r) => r.stage !== 'decided' && r.to.includes(p))
        if (pendingReq) {
          notes.push({ course: token, quarter: qid, message: `Assumes ${pendingReq.from.short} ${pendingReq.from.code} → ${p} is approved (Pending).` })
          return
        }
        const pq = plannedQuarterOf(s, p)
        if (pq && quarterIndex(pq) < quarterIndex(qid)) return
        conflicts.push({
          id: `prereq:${token}:${p}`,
          kind: 'prereq',
          course: token,
          quarter: qid,
          message: `Missing prerequisite: ${p} must be completed before ${q.label}.`,
          fix: pq ? `Move ${p} earlier or ${token} later` : `Plan ${p} in an earlier quarter`,
        })
      })
    })
  }
  return { conflicts, notes }
}

/** Requirement items with no course and no placement → planner chips. */
export function remainingItems(s: AppState, school: School) {
  return areasFor(school).flatMap((area) =>
    area.items.filter((i) => !i.courseCode && itemStatus(s, i) === 'not_started').map((item) => ({ item, area })),
  )
}

// ---------------------------------------------------------------- overview helpers

/** Enrolled now in a course that approved transfer credit already covers (and not resolved). */
export function hasDuplicateEnrollment(s: AppState, code: string) {
  return isEnrolledNow(s, code) && transferCredits(s).has(code) && !s.keptEnrollments.includes(code)
}

const programOrder: Program[] = ['cs', 'stat', 'school']

/** Course codes linked to any requirement for this school, ordered CS → Stats → school, then by code. */
export function courseRows(school: School) {
  const firstProgram = new Map<string, number>()
  areasFor(school).forEach((a) =>
    a.items.forEach((i) => {
      if (!i.courseCode) return
      const rank = programOrder.indexOf(a.program)
      firstProgram.set(i.courseCode, Math.min(firstProgram.get(i.courseCode) ?? 99, rank))
    }),
  )
  return [...firstProgram.entries()]
    .sort((a, b) => a[1] - b[1] || a[0].localeCompare(b[0], 'en', { numeric: true }))
    .map(([code, rank]) => ({ code, group: programOrder[rank] }))
}

/** One-line provenance for a course: where it stands and where it came from. */
export function courseNote(s: AppState, code: string): string {
  const parts: string[] = []
  const done = completionSource(s, code)
  if (done) parts.push(done)
  if (isEnrolledNow(s, code)) parts.push(`Enrolled ${quarterLabel(CURRENT_QUARTER)}`)
  if (s.droppedEnrollments.includes(code)) parts.push(`Marked to drop (${quarterLabel(CURRENT_QUARTER)})`)
  const pendingReq = s.requests.find((r) => r.stage !== 'decided' && r.to.includes(code))
  if (pendingReq) {
    const stage = pendingReq.stage === 'in_review' ? 'in review' : pendingReq.stage === 'received' ? 'received by dept' : 'submitted'
    parts.push(`Transfer ${pendingReq.from.short} ${pendingReq.from.code} ${stage}`)
  }
  const q = plannedQuarterOf(s, code)
  if (q && !done) parts.push(`Planned ${quarterLabel(q)}`)
  return parts.join(' · ') || 'Not planned yet'
}

/** Requirement items (across all areas) that use this course, optionally excluding one. */
export function linksForCourse(code: string, excludeItemId?: string) {
  return itemsForCourse(code).filter(({ item }) => item.id !== excludeItemId)
}

/** Items currently Pending for a school, in display order. */
export function pendingItems(s: AppState, school: School) {
  return areasFor(school).flatMap((area) =>
    area.items.filter((i) => itemStatus(s, i) === 'pending').map((item) => ({ item, area })),
  )
}

/** Provenance line for a requirement item (course note, or placeholder placement). */
export function itemNote(s: AppState, item: RequirementItem) {
  if (item.courseCode) return courseNote(s, item.courseCode)
  const q = plannedQuarterOf(s, ITEM_TOKEN + item.id)
  return q ? `Planned ${quarterLabel(q)} (course not chosen yet)` : 'Not planned yet'
}

// ---------------------------------------------------------------- transfer credits

export const STAGES = ['submitted', 'received', 'in_review', 'decided'] as const
export const stageNames: Record<TransferRequest['stage'], string> = {
  submitted: 'Submitted',
  received: 'Received by dept',
  in_review: 'In review',
  decided: 'Decided',
}

export const isUndecided = (r: TransferRequest) => r.stage !== 'decided'

/** Badge text, e.g. "In review · 14 days" or "Approved Sep 12". */
export function requestBadgeLabel(r: TransferRequest) {
  if (r.stage === 'decided') return `${r.decision === 'approved' ? 'Approved' : 'Denied'} ${formatDate(r.dates.decided!)}`
  const short = r.stage === 'received' ? 'Received' : stageNames[r.stage]
  const days = daysBetween(r.dates.submitted)
  return `${short} · ${days === 0 ? 'today' : days === 1 ? '1 day' : `${days} days`}`
}

/** Whether a follow-up makes sense yet, judged against the typical wait. */
export function followUpAdvice(r: TransferRequest): { tone: 'calm' | 'nudge' | 'late'; text: string } {
  const days = daysBetween(r.dates.submitted)
  const typical = r.context.typicalDays
  if (days > typical + 2) return { tone: 'late', text: `Day ${days}, past the typical ${r.context.typicalWait}. Following up is a good idea.` }
  if (days >= typical - 2) return { tone: 'nudge', text: `Day ${days} of about ${typical}. A follow-up is reasonable now.` }
  return { tone: 'calm', text: `Day ${days} of about ${typical}. Still within the typical wait, so no need to follow up yet.` }
}

/** Approved requests whose course Alex is also enrolled in now (possible duplicate credit). */
export function duplicateCourses(s: AppState, r: TransferRequest) {
  return isApproved(r) ? r.to.filter((code) => hasDuplicateEnrollment(s, code)) : []
}

export type PrecedentDecision = 'approved' | 'denied' | 'mixed'
export function precedentDecision(p: { approved: number; denied: number }): PrecedentDecision {
  if (p.approved && p.denied) return 'mixed'
  return p.approved ? 'approved' : 'denied'
}

// ---------------------------------------------------------------- planner helpers

export function quarterUnits(s: AppState, q: QuarterId | string) {
  return (s.placements[q] ?? []).reduce((sum, t) => sum + placedUnits(t), 0)
}

/** Display name for a planner token (course code or placeholder item). */
export function tokenName(token: string) {
  if (!isItemToken(token)) return token
  const hit = getItem(itemIdFromToken(token))
  return hit ? (hit.area.chipLabel ?? hit.item.label) : token
}

/** CS / STAT / BOTH / SCHOOL tag for a planner card. */
export function tokenTag(token: string, school: School): CourseTag {
  if (isItemToken(token)) {
    const p = getItem(itemIdFromToken(token))?.area.program
    return p === 'cs' ? 'CS' : p === 'stat' ? 'STAT' : 'SCHOOL'
  }
  if (countsForBoth().includes(token)) return 'BOTH'
  const programs = itemsForCourse(token)
    .filter(({ area }) => area.schools.includes(school))
    .map(({ area }) => area.program)
  return programs.includes('cs') ? 'CS' : programs.includes('stat') ? 'STAT' : 'SCHOOL'
}

/** Required courses for the school that are neither done, enrolled, pending nor placed. */
export function unplacedCourses(s: AppState, school: School) {
  const codes = new Set<string>()
  areasFor(school).forEach((a) =>
    a.items.forEach((i) => {
      if (i.courseCode && itemStatus(s, i) === 'not_started') codes.add(i.courseCode)
    }),
  )
  return [...codes]
}

/** A one-click fix for a planner conflict, if there is a safe move. */
export function conflictFix(s: AppState, c: Conflict): { token: string; to: QuarterId; label: string } | null {
  if (!c.course || (c.kind !== 'term' && c.kind !== 'prereq')) return null
  const course = getCourse(c.course)
  if (!course) return null
  const from = quarterIndex(c.quarter)
  // Earliest quarter where every prereq is already satisfied.
  const minIndex = Math.max(
    -1,
    ...course.prereqs.map((p) => {
      if (isCourseDone(s, p) || isEnrolledNow(s, p) || s.requests.some((r) => r.stage !== 'decided' && r.to.includes(p))) return -1
      const pq = plannedQuarterOf(s, p)
      return pq ? quarterIndex(pq) : 99
    }),
  )
  const candidates = Object.keys(s.placements)
    .map((id) => quarters.find((q) => q.id === id)!)
    .filter((q) => q.id !== c.quarter && quarterIndex(q.id) > minIndex && course.offered.includes(q.term))
    .filter((q) => quarterUnits(s, q.id) + course.units <= MAX_UNITS_PER_QUARTER)
    // Nearest quarter first; prefer earlier on ties (keeps graduation on track).
    .sort((a, b) => Math.abs(quarterIndex(a.id) - from) - Math.abs(quarterIndex(b.id) - from) || quarterIndex(a.id) - quarterIndex(b.id))
  const to = candidates[0]
  return to ? { token: c.course, to: to.id, label: `Move ${c.course} to ${to.label}` } : null
}

// ---------------------------------------------------------------- change alert

/** The same state with the demo decision rolled back — used for the Before/After comparison. */
export function beforeEvent(s: AppState): AppState {
  const original = seedRequests.find((r) => r.id === demoEvent.requestId)!
  return { ...s, requests: s.requests.map((r) => (r.id === demoEvent.requestId ? original : r)), droppedEnrollments: [], keptEnrollments: [] }
}

/** Open decisions left from the event (suggestions not yet applied or dismissed). */
export function openSuggestions(s: AppState) {
  return s.eventFired ? demoEvent.suggestions.filter((sg) => s.suggestions[sg.id] === 'open') : []
}

// ---------------------------------------------------------------- study abroad preview

export interface AbroadPreview {
  quarter: QuarterId
  /** Pre-approved courses Alex would take abroad, and the plan token each one covers */
  taken: { course: AbroadCourse; token: string }[]
  /** NU courses that had to leave the abroad quarter, and where they went (null = no room) */
  moved: { token: string; from: QuarterId; to: QuarterId | null }[]
  /** Planner conflicts the trip would create (beyond today's) */
  newConflicts: Conflict[]
  placements: Record<string, string[]>
  ok: boolean
  reason: string | null
}

/**
 * Simulate going abroad for one quarter against the live plan:
 * take up to 4 pre-approved courses, re-home every NU course displaced from that quarter
 * in the earliest valid quarter, then re-run the planner's own checks.
 */
export function previewAbroad(s: AppState, program: AbroadProgram): AbroadPreview {
  const Q = program.quarter
  const original = s.placements[Q] ?? []
  const usedItems = new Set<string>()

  const tokenFor = (c: AbroadCourse): string | null => {
    if (c.nuEquivalent && getCourse(c.nuEquivalent)) {
      const code = c.nuEquivalent
      if (isCourseDone(s, code) || isEnrolledNow(s, code) || s.requests.some((r) => r.stage !== 'decided' && r.to.includes(code))) return null
      return code
    }
    if (c.fills) {
      const area = requirementAreas.find((a) => a.id === c.fills)
      const open = area?.items.find((i) => !i.courseCode && !usedItems.has(i.id) && itemStatus(s, i) !== 'done' && !plannedQuarterOf(s, ITEM_TOKEN + i.id))
      const planned = area?.items.find((i) => !i.courseCode && !usedItems.has(i.id) && plannedQuarterOf(s, ITEM_TOKEN + i.id))
      const pick = open ?? planned
      if (!pick) return null
      usedItems.add(pick.id)
      return ITEM_TOKEN + pick.id
    }
    return null
  }

  // Prefer courses that cover what's already planned for that quarter, then elective slots, then the rest.
  const candidates = program.courses
    .filter((c) => c.status === 'pre_approved')
    .sort((a, b) => {
      const rank = (c: AbroadCourse) => (c.nuEquivalent && original.includes(c.nuEquivalent) ? 0 : c.fills ? 1 : 2)
      return rank(a) - rank(b)
    })
  const taken: AbroadPreview['taken'] = []
  for (const c of candidates) {
    if (taken.length >= MAX_UNITS_PER_QUARTER) break
    const token = tokenFor(c)
    if (token && !taken.some((t) => t.token === token)) taken.push({ course: c, token })
  }
  const takenTokens = new Set(taken.map((t) => t.token))

  const placements: Record<string, string[]> = Object.fromEntries(
    Object.entries(s.placements).map(([q, list]) => [q, list.filter((t) => !takenTokens.has(t))]),
  )
  placements[Q] = [...takenTokens]
  const displaced = original.filter((t) => !takenTokens.has(t))

  const units = (q: string) => (placements[q] ?? []).reduce((n, t) => n + placedUnits(t), 0)
  const prereqsBefore = (token: string, qIdx: number) =>
    isItemToken(token) ||
    (getCourse(token)?.prereqs ?? []).every((p) => {
      if (isCourseDone(s, p) || isEnrolledNow(s, p) || s.requests.some((r) => r.stage !== 'decided' && r.to.includes(p))) return true
      const pq = Object.entries(placements).find(([, list]) => list.includes(p))?.[0]
      return pq !== undefined && quarterIndex(pq) < qIdx
    })

  const moved: AbroadPreview['moved'] = displaced.map((token) => {
    const course = isItemToken(token) ? undefined : getCourse(token)
    const to = Object.keys(placements)
      .filter((q) => q !== Q)
      .sort((a, b) => quarterIndex(a) - quarterIndex(b))
      .find((q) => {
        const term = quarters.find((x) => x.id === q)!.term
        return units(q) < MAX_UNITS_PER_QUARTER && (!course || course.offered.includes(term)) && prereqsBefore(token, quarterIndex(q))
      }) as QuarterId | undefined
    if (to) placements[to] = [...placements[to], token]
    return { token, from: Q, to: to ?? null }
  })

  // Re-run the planner's checks on the simulated plan. Courses taken abroad are exempt from NU term offerings.
  const baseline = new Set(plannerChecks(s).conflicts.map((c) => c.id))
  const sim = plannerChecks({ ...s, placements }).conflicts.filter((c) => !(c.kind === 'term' && c.quarter === Q))
  const newConflicts = sim.filter((c) => !baseline.has(c.id))
  const stuck = moved.find((m) => !m.to)
  const reason = stuck
    ? `No room for ${tokenName(stuck.token)} in another quarter before ${student.expectedGrad}.`
    : newConflicts[0]?.message ?? null
  return { quarter: Q, taken, moved, newConflicts, placements, ok: !reason, reason }
}

/** Pre-approved courses that count toward a major or school requirement. */
export const countingCourses = (p: AbroadProgram) => p.courses.filter((c) => c.status === 'pre_approved')
