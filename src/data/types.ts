// Shared types for the Degree Tracker prototype.
// The data file stores facts; every status and count is derived in src/state/selectors.ts.

export type Term = 'Fall' | 'Winter' | 'Spring'
export type QuarterId = 'F25' | 'W26' | 'S26' | 'F26' | 'W27' | 'S27' | 'F27' | 'W28' | 'S28'
export type School = 'weinberg' | 'mccormick'
export type Program = 'cs' | 'stat' | 'school'
export type Certainty = 'official' | 'pending' | 'assumed'
export type ReqStatus = 'done' | 'in_progress' | 'planned' | 'pending' | 'not_started'
export type CourseTag = 'CS' | 'STAT' | 'BOTH' | 'SCHOOL'

export interface Quarter {
  id: QuarterId
  term: Term
  year: number
  label: string
}

/** Context that must accompany every Pending status (A6 Q2: never a badge alone). */
export interface PendingContext {
  handledBy: string
  pastApprovals: { approved: number; total: number }
  typicalWait: string
  /** Typical wait in days, used to judge whether a follow-up is reasonable */
  typicalDays: number
  /** ISO date the request went in */
  since: string
  action: { needed: boolean; text: string }
  backup: string
}

export interface Course {
  code: string
  title: string
  units: number
  offered: Term[]
  prereqs: string[]
}

export type CompletionVia =
  | { kind: 'nu'; quarter: QuarterId }
  | { kind: 'transfer'; requestId: string }

export interface Completion {
  code: string
  via: CompletionVia
}

export interface RequirementItem {
  id: string
  label: string
  /** Course used to satisfy this item; undefined = nothing assigned yet */
  courseCode?: string
  /** Certainty of the course→requirement link. Defaults to 'official'. */
  certainty?: Certainty
  /** Required when certainty is 'pending' */
  pending?: PendingContext
  /** Transfer request whose decision this link waits on, if any */
  pendingRequestId?: string
}

export interface SourceRule {
  doc: string
  section: string
  text: string
}

export interface RequirementArea {
  id: string
  name: string
  /** Short column label for the matrix header */
  short?: string
  /** Singular form, e.g. "Tech elective" for "Tech electives" */
  singular?: string
  program: Program
  schools: School[]
  sourceRule: SourceRule
  items: RequirementItem[]
  /** Label used for the planner chip when an item has no course yet */
  chipLabel?: string
}

export type RequestStage = 'submitted' | 'received' | 'in_review' | 'decided'

export interface TransferRequest {
  id: string
  from: { institution: string; short: string; code: string; title: string }
  to: string[]
  dept: string
  stage: RequestStage
  decision?: 'approved' | 'denied'
  dates: { submitted: string; received?: string; inReview?: string; decided?: string }
  context: PendingContext
  /** Concrete syllabus topics the department looks for (used in follow-up drafts) */
  syllabusTopics?: string
}

export interface Precedent {
  id: string
  institution: string
  short: string
  code: string
  title: string
  nuEquivalent: string | null
  countsToward: string
  dept: string
  approved: number
  denied: number
  lastYear: number
  note?: string
}

export interface Contact {
  id: string
  name: string
  role: string
  dept: string
}

export interface PlanSeed {
  quarters: Quarter[]
  placements: Record<string, string[]>
}

export interface Suggestion {
  id: string
  kind: 'move' | 'drop_enrollment'
  course: string
  from?: QuarterId
  to?: QuarterId
  isConflict: boolean
  title: string
  why: string
  applyLabel: string
  dismissLabel: string
}

export interface DemoEvent {
  id: string
  date: string
  requestId: string
  approvedCourse: string
  notification: string
  suggestions: Suggestion[]
}

export type AbroadCourseStatus = 'pre_approved' | 'not_evaluated' | 'general'

export interface AbroadCourse {
  title: string
  /** Northwestern course code it is approved as (when it maps to a specific course) */
  nuEquivalent?: string
  /** Requirement area it fills when it maps to an elective slot rather than a specific course */
  fills?: string
  countsToward: string
  status: AbroadCourseStatus
}

export interface AbroadProgram {
  id: string
  name: string
  city: string
  region: 'Europe' | 'Oceania' | 'Asia'
  quarter: QuarterId
  courses: AbroadCourse[]
}
