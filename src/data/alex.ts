// Single source of truth for the prototype. All data is fictional.
// Store facts only — statuses, counts and percentages are derived in src/state/selectors.ts.

import type {
  AbroadProgram,
  Completion,
  Contact,
  Course,
  DemoEvent,
  PendingContext,
  PlanSeed,
  Precedent,
  Quarter,
  RequirementArea,
  TransferRequest,
} from './types'

/** Fixed "today" for the prototype (Tuesday, matches Sketch G). */
export const TODAY = '2026-11-03'
export const CURRENT_QUARTER = 'F26' as const
export const MAX_UNITS_PER_QUARTER = 4

export const student = {
  name: 'Alex Chen',
  from: 'University of Toronto',
  currentSchool: 'weinberg' as const,
  targetSchool: 'mccormick' as const,
  programLine: 'Weinberg BA CS → McCormick BS CS · 2nd major Statistics',
  expectedGrad: 'June 2028',
}

export const schoolNames = {
  weinberg: { short: 'Weinberg BA', long: 'Weinberg BA Computer Science' },
  mccormick: { short: 'McCormick BS', long: 'McCormick BS Computer Science' },
} as const

export const programNames = {
  cs: 'Computer Science',
  stat: 'Statistics',
  school: 'School requirements',
} as const

// ---------------------------------------------------------------- quarters

export const quarters: Quarter[] = [
  { id: 'F25', term: 'Fall', year: 2025, label: 'Fall 2025' },
  { id: 'W26', term: 'Winter', year: 2026, label: 'Winter 2026' },
  { id: 'S26', term: 'Spring', year: 2026, label: 'Spring 2026' },
  { id: 'F26', term: 'Fall', year: 2026, label: 'Fall 2026' },
  { id: 'W27', term: 'Winter', year: 2027, label: 'Winter 2027' },
  { id: 'S27', term: 'Spring', year: 2027, label: 'Spring 2027' },
  { id: 'F27', term: 'Fall', year: 2027, label: 'Fall 2027' },
  { id: 'W28', term: 'Winter', year: 2028, label: 'Winter 2028' },
  { id: 'S28', term: 'Spring', year: 2028, label: 'Spring 2028' },
]

// ---------------------------------------------------------------- courses

const ALL: Course['offered'] = ['Fall', 'Winter', 'Spring']

export const courses: Course[] = [
  { code: 'COMP_SCI 111', title: 'Fundamentals of Computer Programming I', units: 1, offered: ALL, prereqs: [] },
  { code: 'COMP_SCI 211', title: 'Fundamentals of Computer Programming II', units: 1, offered: ALL, prereqs: ['COMP_SCI 111'] },
  { code: 'COMP_SCI 212', title: 'Mathematical Foundations of Computer Science', units: 1, offered: ALL, prereqs: ['COMP_SCI 111'] },
  { code: 'COMP_SCI 213', title: 'Introduction to Computer Systems', units: 1, offered: ALL, prereqs: ['COMP_SCI 211'] },
  { code: 'COMP_SCI 214', title: 'Data Structures', units: 1, offered: ALL, prereqs: ['COMP_SCI 211'] },
  { code: 'COMP_SCI 315', title: 'Design, Technology, and Research', units: 1, offered: ALL, prereqs: [] },
  { code: 'COMP_SCI 336', title: 'Design and Analysis of Algorithms', units: 1, offered: ALL, prereqs: ['COMP_SCI 214', 'COMP_SCI 212'] },
  { code: 'STAT 210', title: 'Introductory Probability and Statistics', units: 1, offered: ALL, prereqs: [] },
  { code: 'STAT 303-1', title: 'Data Science 1', units: 1, offered: ALL, prereqs: ['STAT 210'] },
  { code: 'STAT 320-1', title: 'Probability', units: 1, offered: ALL, prereqs: ['MATH 230-1'] },
  { code: 'STAT 350', title: 'Regression Analysis', units: 1, offered: ['Fall', 'Spring'], prereqs: ['STAT 320-1'] },
  { code: 'MATH 220-1', title: 'Single-Variable Calculus I', units: 1, offered: ALL, prereqs: [] },
  { code: 'MATH 220-2', title: 'Single-Variable Calculus II', units: 1, offered: ALL, prereqs: ['MATH 220-1'] },
  { code: 'MATH 230-1', title: 'Multivariable Calculus', units: 1, offered: ALL, prereqs: ['MATH 220-2'] },
  { code: 'PHYSICS 135-1', title: 'General Physics I', units: 1, offered: ALL, prereqs: [] },
  { code: 'CHEM 131', title: 'General Chemistry I', units: 1, offered: ALL, prereqs: [] },
  { code: 'GEN_ENG 205-1', title: 'Engineering Analysis I', units: 1, offered: ALL, prereqs: [] },
  { code: 'DSGN 106-1', title: 'Design Thinking and Communication I', units: 1, offered: ALL, prereqs: [] },
  { code: 'DSGN 106-2', title: 'Design Thinking and Communication II', units: 1, offered: ALL, prereqs: ['DSGN 106-1'] },
  { code: 'ECON 201', title: 'Introduction to Macroeconomics', units: 1, offered: ALL, prereqs: [] },
  { code: 'FRENCH 111-1', title: 'Elementary French I', units: 1, offered: ALL, prereqs: [] },
  { code: 'FRENCH 111-2', title: 'Elementary French II', units: 1, offered: ALL, prereqs: ['FRENCH 111-1'] },
]

// ---------------------------------------------------------------- history

/** Courses completed at Northwestern. Transfer completions are derived from approved requests. */
export const completions: Completion[] = [
  { code: 'COMP_SCI 111', via: { kind: 'nu', quarter: 'F25' } },
  { code: 'CHEM 131', via: { kind: 'nu', quarter: 'F25' } },
  { code: 'ECON 201', via: { kind: 'nu', quarter: 'F25' } },
  { code: 'COMP_SCI 212', via: { kind: 'nu', quarter: 'W26' } },
  { code: 'GEN_ENG 205-1', via: { kind: 'nu', quarter: 'W26' } },
  { code: 'DSGN 106-1', via: { kind: 'nu', quarter: 'W26' } },
  { code: 'COMP_SCI 315', via: { kind: 'nu', quarter: 'S26' } },
  { code: 'DSGN 106-2', via: { kind: 'nu', quarter: 'S26' } },
  { code: 'FRENCH 111-1', via: { kind: 'nu', quarter: 'S26' } },
]

/** Enrolled this quarter (Fall 2026). */
export const enrolledNow: string[] = ['COMP_SCI 211', 'PHYSICS 135-1', 'FRENCH 111-2']

// ---------------------------------------------------------------- contacts

export const contacts: Contact[] = [
  { id: 'cs-office', name: 'CS Undergraduate Office', role: 'Transfer credit coordinator', dept: 'Computer Science' },
  { id: 'cs-adviser', name: 'CS Undergraduate Office', role: 'Academic adviser', dept: 'Computer Science' },
  { id: 'stat-office', name: 'Statistics Undergraduate Office', role: 'Director of Undergraduate Studies', dept: 'Statistics' },
  { id: 'math-office', name: 'Mathematics Undergraduate Office', role: 'Transfer credit evaluator', dept: 'Mathematics' },
  { id: 'physics-office', name: 'Physics Department Advising', role: 'Transfer credit evaluator', dept: 'Physics and Astronomy' },
  { id: 'abroad-office', name: 'Study Abroad Office', role: 'Study abroad adviser', dept: 'Study Abroad' },
]

// ---------------------------------------------------------------- pending contexts

export const pendingContexts = {
  cs214Stats: {
    handledBy: 'Statistics Undergraduate Office',
    pastApprovals: { approved: 6, total: 6 },
    typicalWait: '~2 weeks',
    typicalDays: 14,
    since: '2026-10-22',
    action: { needed: false, text: 'No action needed' },
    backup: 'If denied: take another Stats 300-level elective instead.',
  },
  csc148: {
    handledBy: 'CS Undergraduate Office',
    pastApprovals: { approved: 6, total: 6 },
    typicalWait: '~2 weeks',
    typicalDays: 14,
    since: '2026-10-20',
    action: { needed: false, text: 'No action needed' },
    backup: "If denied: you're already enrolled in COMP_SCI 211 this quarter, so you're covered.",
  },
  sta247: {
    handledBy: 'Statistics Undergraduate Office',
    pastApprovals: { approved: 3, total: 4 },
    typicalWait: '~3 weeks',
    typicalDays: 21,
    since: '2026-10-28',
    action: { needed: true, text: 'Action: send the STA247 syllabus covering probability distributions and expected value' },
    backup: 'If denied: take STAT 210 in Winter 2027.',
  },
  mat137: {
    handledBy: 'Mathematics Undergraduate Office',
    pastApprovals: { approved: 9, total: 9 },
    typicalWait: '~3 weeks',
    typicalDays: 21,
    since: '2026-08-18',
    action: { needed: false, text: 'No action needed' },
    backup: 'Decided — approved.',
  },
  phy131: {
    handledBy: 'Physics Department Advising',
    pastApprovals: { approved: 4, total: 4 },
    typicalWait: '~3 weeks',
    typicalDays: 21,
    since: '2026-09-02',
    action: { needed: false, text: 'No action needed' },
    backup: 'Decided — approved.',
  },
} satisfies Record<string, PendingContext>

// ---------------------------------------------------------------- requirements

const CS_RULES = 'Computer Science major requirements (2026–27 catalog)'
const STAT_RULES = 'Statistics major requirements (2026–27 catalog)'
const MCC_RULES = 'McCormick School of Engineering undergraduate requirements (2026–27)'
const WCAS_RULES = 'Weinberg College degree requirements (2026–27)'

export const requirementAreas: RequirementArea[] = [
  // ---- Computer Science major (same in both schools in this simplified model)
  {
    id: 'cs-core',
    name: 'CS core',
    program: 'cs',
    schools: ['weinberg', 'mccormick'],
    sourceRule: { doc: CS_RULES, section: 'Core courses', text: 'Complete all six core courses: COMP_SCI 111, 211, 212, 213, 214 and 336.' },
    items: [
      { id: 'cs-core-111', label: 'Fundamentals I', courseCode: 'COMP_SCI 111' },
      { id: 'cs-core-211', label: 'Fundamentals II', courseCode: 'COMP_SCI 211', certainty: 'pending', pending: pendingContexts.csc148, pendingRequestId: 'req-csc148' },
      { id: 'cs-core-212', label: 'Discrete math', courseCode: 'COMP_SCI 212' },
      { id: 'cs-core-213', label: 'Computer systems', courseCode: 'COMP_SCI 213' },
      { id: 'cs-core-214', label: 'Data structures', courseCode: 'COMP_SCI 214' },
      { id: 'cs-core-336', label: 'Algorithms', courseCode: 'COMP_SCI 336' },
    ],
  },
  {
    id: 'cs-breadth',
    name: 'CS breadth',
    program: 'cs',
    schools: ['weinberg', 'mccormick'],
    chipLabel: 'Systems breadth',
    sourceRule: { doc: CS_RULES, section: 'Breadth', text: 'One course from the Interfaces area and one from the Systems area.' },
    items: [
      { id: 'cs-breadth-interfaces', label: 'Interfaces breadth', courseCode: 'COMP_SCI 315' },
      { id: 'cs-breadth-systems', label: 'Systems breadth' },
    ],
  },
  {
    id: 'cs-tech',
    name: 'Tech electives',
    singular: 'Tech elective',
    program: 'cs',
    schools: ['weinberg', 'mccormick'],
    chipLabel: 'Tech elective',
    sourceRule: { doc: CS_RULES, section: 'Technical electives', text: 'Two 300-level COMP_SCI courses beyond the core and breadth.' },
    items: [
      { id: 'cs-tech-1', label: 'Tech elective 1' },
      { id: 'cs-tech-2', label: 'Tech elective 2' },
    ],
  },

  // ---- Statistics major
  {
    id: 'stat-core',
    name: 'Stats core',
    program: 'stat',
    schools: ['weinberg', 'mccormick'],
    sourceRule: { doc: STAT_RULES, section: 'Core', text: 'STAT 210, STAT 303-1 and STAT 320-1.' },
    items: [
      { id: 'stat-core-210', label: 'Intro probability & statistics', courseCode: 'STAT 210', certainty: 'pending', pending: pendingContexts.sta247, pendingRequestId: 'req-sta247' },
      { id: 'stat-core-303', label: 'Data science', courseCode: 'STAT 303-1' },
      { id: 'stat-core-320', label: 'Probability', courseCode: 'STAT 320-1' },
    ],
  },
  {
    id: 'stat-300',
    name: 'Stats 300-level electives',
    short: 'Stats 300-level',
    singular: 'Stats 300-level elective',
    program: 'stat',
    schools: ['weinberg', 'mccormick'],
    chipLabel: 'Stats 300-level elective',
    sourceRule: {
      doc: STAT_RULES,
      section: 'Electives',
      text: 'Three 300-level electives. Up to one 200- or 300-level course from another department (for example COMP_SCI 214) may count with approval from the Statistics department.',
    },
    items: [
      { id: 'stat-300-350', label: 'Stats 300-level elective 1', courseCode: 'STAT 350' },
      { id: 'stat-300-214', label: 'Stats 300-level elective 2', courseCode: 'COMP_SCI 214', certainty: 'pending', pending: pendingContexts.cs214Stats },
      { id: 'stat-300-3', label: 'Stats 300-level elective 3' },
    ],
  },
  {
    id: 'stat-math',
    name: 'Math foundation',
    program: 'stat',
    schools: ['weinberg', 'mccormick'],
    sourceRule: { doc: STAT_RULES, section: 'Mathematics foundation', text: 'MATH 220-1, 220-2 and 230-1, or approved transfer equivalents.' },
    items: [
      { id: 'stat-math-220-1', label: 'Calculus I', courseCode: 'MATH 220-1' },
      { id: 'stat-math-220-2', label: 'Calculus II', courseCode: 'MATH 220-2' },
      { id: 'stat-math-230-1', label: 'Multivariable calculus', courseCode: 'MATH 230-1' },
    ],
  },

  // ---- School requirements
  {
    id: 'math-sci',
    name: 'Math & science core',
    short: 'Math & science',
    program: 'school',
    schools: ['weinberg', 'mccormick'],
    sourceRule: { doc: MCC_RULES, section: 'Mathematics and basic science', text: 'MATH 220-1, 220-2, 230-1 plus two basic science courses (e.g. PHYSICS 135-1, CHEM 131).' },
    items: [
      { id: 'ms-220-1', label: 'Calculus I', courseCode: 'MATH 220-1' },
      { id: 'ms-220-2', label: 'Calculus II', courseCode: 'MATH 220-2' },
      { id: 'ms-230-1', label: 'Multivariable calculus', courseCode: 'MATH 230-1' },
      { id: 'ms-phys', label: 'Basic science: physics', courseCode: 'PHYSICS 135-1' },
      { id: 'ms-chem', label: 'Basic science: chemistry', courseCode: 'CHEM 131' },
    ],
  },
  {
    id: 'eng-analysis',
    name: 'Engineering analysis',
    short: 'Eng. analysis',
    program: 'school',
    schools: ['mccormick'],
    sourceRule: { doc: MCC_RULES, section: 'Engineering analysis', text: 'GEN_ENG 205-1 or equivalent.' },
    items: [{ id: 'ea-205', label: 'Engineering analysis', courseCode: 'GEN_ENG 205-1', certainty: 'assumed' }],
  },
  {
    id: 'design-comm',
    name: 'Design & communication',
    short: 'Design & comm.',
    program: 'school',
    schools: ['mccormick'],
    sourceRule: { doc: MCC_RULES, section: 'Design and communication', text: 'DSGN 106-1 and DSGN 106-2.' },
    items: [
      { id: 'dc-106-1', label: 'Design thinking I', courseCode: 'DSGN 106-1', certainty: 'assumed' },
      { id: 'dc-106-2', label: 'Design thinking II', courseCode: 'DSGN 106-2', certainty: 'assumed' },
    ],
  },
  {
    id: 'eng-dist',
    name: 'Engineering distribution',
    short: 'Eng. distribution',
    program: 'school',
    schools: ['mccormick'],
    chipLabel: 'Engineering distribution',
    sourceRule: { doc: MCC_RULES, section: 'Social sciences / humanities', text: 'Two courses in social sciences or humanities.' },
    items: [
      { id: 'ed-1', label: 'Social science', courseCode: 'ECON 201', certainty: 'assumed' },
      { id: 'ed-2', label: 'Humanities' },
    ],
  },
  {
    id: 'foreign-lang',
    name: 'Foreign language',
    program: 'school',
    schools: ['weinberg'],
    chipLabel: 'Foreign language',
    sourceRule: { doc: WCAS_RULES, section: 'Foreign language proficiency', text: 'Two quarters of one language at the 111 level or higher.' },
    items: [
      { id: 'fl-1', label: 'Language 1', courseCode: 'FRENCH 111-1' },
      { id: 'fl-2', label: 'Language 2', courseCode: 'FRENCH 111-2' },
    ],
  },
  {
    id: 'wcas-dist',
    name: 'Distribution areas',
    singular: 'Distribution area',
    program: 'school',
    schools: ['weinberg'],
    chipLabel: 'Distribution area',
    sourceRule: { doc: WCAS_RULES, section: 'Distribution requirements', text: 'One course each in natural sciences, social sciences, and literature & fine arts (simplified).' },
    items: [
      { id: 'wd-natural', label: 'Natural sciences', courseCode: 'CHEM 131' },
      { id: 'wd-social', label: 'Social sciences', courseCode: 'ECON 201' },
      { id: 'wd-lit', label: 'Literature & fine arts' },
    ],
  },
]

/** Shown in the drawer for any 'assumed' link. */
export const assumedExplanation =
  "Mapped using McCormick's published rules. It becomes Official once your school transfer to McCormick is approved."

// ---------------------------------------------------------------- transfer requests

export const transferRequests: TransferRequest[] = [
  {
    id: 'req-mat137',
    from: { institution: 'University of Toronto', short: 'U of T', code: 'MAT137', title: 'Calculus with Proofs' },
    to: ['MATH 220-1', 'MATH 220-2'],
    dept: 'Mathematics',
    stage: 'decided',
    decision: 'approved',
    dates: { submitted: '2026-08-18', received: '2026-08-20', inReview: '2026-08-27', decided: '2026-09-12' },
    context: pendingContexts.mat137,
  },
  {
    id: 'req-csc148',
    from: { institution: 'University of Toronto', short: 'U of T', code: 'CSC148', title: 'Introduction to Computer Science' },
    to: ['COMP_SCI 211'],
    dept: 'Computer Science',
    stage: 'in_review',
    dates: { submitted: '2026-10-20', received: '2026-10-22', inReview: '2026-10-27' },
    context: pendingContexts.csc148,
    syllabusTopics: 'recursion and linked lists',
  },
  {
    id: 'req-sta247',
    from: { institution: 'University of Toronto', short: 'U of T', code: 'STA247', title: 'Probability with Computer Applications' },
    to: ['STAT 210'],
    dept: 'Statistics',
    stage: 'received',
    dates: { submitted: '2026-10-28', received: '2026-10-30' },
    context: pendingContexts.sta247,
    syllabusTopics: 'probability distributions and expected value',
  },
  {
    id: 'req-phy131',
    from: { institution: 'University of Toronto', short: 'U of T', code: 'PHY131', title: 'Introduction to Physics I' },
    to: ['PHYSICS 135-1'],
    dept: 'Physics',
    stage: 'decided',
    decision: 'approved',
    dates: { submitted: '2026-09-02', received: '2026-09-04', inReview: '2026-09-10', decided: '2026-09-25' },
    context: pendingContexts.phy131,
  },
]

// ---------------------------------------------------------------- past approvals (Sketch E)

export const precedents: Precedent[] = [
  { id: 'p-csc148', institution: 'University of Toronto', short: 'U of T', code: 'CSC148', title: 'Introduction to Computer Science', nuEquivalent: 'COMP_SCI 211', countsToward: 'CS core', dept: 'Computer Science', approved: 6, denied: 0, lastYear: 2025, note: 'Approved when the syllabus covered recursion and linked lists.' },
  { id: 'p-csc165', institution: 'University of Toronto', short: 'U of T', code: 'CSC165', title: 'Mathematical Expression and Reasoning', nuEquivalent: 'COMP_SCI 212', countsToward: 'CS core', dept: 'Computer Science', approved: 3, denied: 0, lastYear: 2024 },
  { id: 'p-csc209', institution: 'University of Toronto', short: 'U of T', code: 'CSC209', title: 'Software Tools and Systems Programming', nuEquivalent: null, countsToward: 'General credit only', dept: 'Computer Science', approved: 0, denied: 2, lastYear: 2025, note: 'No direct NU equivalent; counted as general elective credit.' },
  { id: 'p-csc263', institution: 'University of Toronto', short: 'U of T', code: 'CSC263', title: 'Data Structures and Analysis', nuEquivalent: 'COMP_SCI 214', countsToward: 'CS core', dept: 'Computer Science', approved: 2, denied: 1, lastYear: 2025, note: 'Approval depended on the syllabus covering balanced search trees and hash tables.' },
  { id: 'p-sta247', institution: 'University of Toronto', short: 'U of T', code: 'STA247', title: 'Probability with Computer Applications', nuEquivalent: 'STAT 210', countsToward: 'Stats core', dept: 'Statistics', approved: 3, denied: 1, lastYear: 2025, note: 'Approval depended on the syllabus covering probability distributions and expected value.' },
  { id: 'p-mat137', institution: 'University of Toronto', short: 'U of T', code: 'MAT137', title: 'Calculus with Proofs', nuEquivalent: 'MATH 220-1 & MATH 220-2', countsToward: 'Math foundation', dept: 'Mathematics', approved: 9, denied: 0, lastYear: 2026 },
  { id: 'p-phy131', institution: 'University of Toronto', short: 'U of T', code: 'PHY131', title: 'Introduction to Physics I', nuEquivalent: 'PHYSICS 135-1', countsToward: 'Math & science core', dept: 'Physics', approved: 4, denied: 0, lastYear: 2025 },
  { id: 'p-comp250', institution: 'McGill University', short: 'McGill', code: 'COMP 250', title: 'Introduction to Computer Science', nuEquivalent: 'COMP_SCI 214', countsToward: 'CS core', dept: 'Computer Science', approved: 2, denied: 0, lastYear: 2024 },
  { id: 'p-cpsc221', institution: 'University of British Columbia', short: 'UBC', code: 'CPSC 221', title: 'Basic Algorithms and Data Structures', nuEquivalent: 'COMP_SCI 214', countsToward: 'CS core', dept: 'Computer Science', approved: 1, denied: 1, lastYear: 2025, note: 'Approval depended on the syllabus covering balanced search trees and hash tables.' },
]

// ---------------------------------------------------------------- planner seed

/** Placements hold course codes, or `item:<requirementItemId>` for placeholder chips. */
export const planSeed: PlanSeed = {
  quarters: quarters.filter((q) => ['W27', 'S27', 'F27', 'W28', 'S28'].includes(q.id)),
  placements: {
    W27: ['COMP_SCI 213', 'STAT 303-1', 'MATH 230-1'],
    S27: ['COMP_SCI 214', 'STAT 320-1'],
    F27: ['COMP_SCI 336'],
    W28: ['STAT 350'],
    S28: [],
  },
}

// ---------------------------------------------------------------- demo event

export const demoEvent: DemoEvent = {
  id: 'csc148-approved',
  date: TODAY,
  requestId: 'req-csc148',
  approvedCourse: 'COMP_SCI 211',
  notification: 'Your transfer credit for U of T CSC148 was APPROVED as COMP_SCI 211.',
  suggestions: [
    {
      id: 'move-214',
      kind: 'move',
      course: 'COMP_SCI 214',
      from: 'S27',
      to: 'W27',
      isConflict: false,
      title: 'COMP_SCI 214 can move up to Winter 2027',
      why: "Its prerequisite, COMP_SCI 211, is now officially complete, and Winter 2027 has room. You placed it in Spring, so we won't move it unless you apply.",
      applyLabel: 'Apply',
      dismissLabel: 'Dismiss',
    },
    {
      id: 'drop-211',
      kind: 'drop_enrollment',
      course: 'COMP_SCI 211',
      isConflict: true,
      title: "You're enrolled in COMP_SCI 211 this quarter. Drop it?",
      why: 'You now have credit for COMP_SCI 211 through U of T CSC148. Taking it again would duplicate credit. Drop it in CAESAR before the drop deadline (Fri, Nov 13).',
      applyLabel: 'Mark to drop',
      dismissLabel: 'Keep it',
    },
  ],
}

/** Drop deadline used in conflict copy. */
export const DROP_DEADLINE = 'Fri, Nov 13'

// ---------------------------------------------------------------- study abroad (Sketch H, nice-to-have)

/** Fictional partner programs. Course mappings are fictional too. */
export const abroadPrograms: AbroadProgram[] = [
  {
    id: 'copenhagen',
    name: 'Copenhagen Computing Semester',
    city: 'Copenhagen, Denmark',
    region: 'Europe',
    quarter: 'W27',
    courses: [
      { title: 'Machine Learning', fills: 'cs-tech', nuEquivalent: 'COMP_SCI 349', countsToward: 'CS tech elective', status: 'pre_approved' },
      { title: 'Computer Systems', nuEquivalent: 'COMP_SCI 213', countsToward: 'CS core', status: 'pre_approved' },
      { title: 'Data Science Methods', nuEquivalent: 'STAT 303-1', countsToward: 'Stats core', status: 'pre_approved' },
      { title: 'Multivariable Calculus', nuEquivalent: 'MATH 230-1', countsToward: 'Math foundation', status: 'pre_approved' },
      { title: 'Applied Regression', nuEquivalent: 'STAT 350', countsToward: 'Stats 300-level elective', status: 'pre_approved' },
      { title: 'Databases', countsToward: '—', status: 'not_evaluated' },
      { title: 'Danish Culture and Society', countsToward: 'General credit only', status: 'general' },
    ],
  },
  {
    id: 'madrid',
    name: 'Madrid Engineering Exchange',
    city: 'Madrid, Spain',
    region: 'Europe',
    quarter: 'S27',
    courses: [
      { title: 'Probability Theory', nuEquivalent: 'STAT 320-1', countsToward: 'Stats core', status: 'pre_approved' },
      { title: 'Data Structures', countsToward: '—', status: 'not_evaluated' },
      { title: 'Software Engineering', countsToward: '—', status: 'not_evaluated' },
      { title: 'Intermediate Spanish', countsToward: 'General credit only', status: 'general' },
    ],
  },
  {
    id: 'melbourne',
    name: 'Melbourne Direct Enrollment',
    city: 'Melbourne, Australia',
    region: 'Oceania',
    quarter: 'W27',
    courses: [
      { title: 'Statistical Learning', fills: 'stat-300', countsToward: 'Stats 300-level elective', status: 'pre_approved' },
      { title: 'Software Design', fills: 'cs-tech', countsToward: 'CS tech elective', status: 'pre_approved' },
      { title: 'Operating Systems', countsToward: '—', status: 'not_evaluated' },
      { title: 'Australian Studies', countsToward: 'General credit only', status: 'general' },
    ],
  },
  {
    id: 'seoul',
    name: 'Seoul Engineering Exchange',
    city: 'Seoul, South Korea',
    region: 'Asia',
    quarter: 'F27',
    courses: [
      { title: 'Algorithms', countsToward: '—', status: 'not_evaluated' },
      { title: 'Korean Language I', countsToward: 'General credit only', status: 'general' },
      { title: 'Korean Society and Technology', countsToward: 'General credit only', status: 'general' },
    ],
  },
]
