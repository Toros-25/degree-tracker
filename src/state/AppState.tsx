// In-memory app state seeded from src/data/alex.ts. "Reset demo" restores the seed.

import { createContext, useContext, useMemo, useReducer, type Dispatch, type ReactNode } from 'react'
import { TODAY, demoEvent, planSeed, student, transferRequests } from '../data/alex'
import type { Program, QuarterId, School, TransferRequest } from '../data/types'

export type SuggestionState = 'open' | 'applied' | 'dismissed'

/** Overview view settings — kept in app state so they survive navigation and reset with the demo. */
export interface OverviewUi {
  view: 'matrix' | 'checklist'
  school: School
  tab: Program
  bothOnly: boolean
}

export interface AppState {
  eventFired: boolean
  /** Desktop toast / phone push for the demo event */
  notificationVisible: boolean
  requests: TransferRequest[]
  placements: Record<string, string[]>
  /** Snapshots of placements before each manual planner move (Undo last move) */
  planHistory: { placements: Record<string, string[]>; label: string }[]
  suggestions: Record<string, SuggestionState>
  /** Order in which suggestions were applied/dismissed (Undo on What Changed) */
  suggestionHistory: string[]
  droppedEnrollments: string[]
  keptEnrollments: string[]
  overview: OverviewUi
}

export function seedState(): AppState {
  return {
    eventFired: false,
    notificationVisible: false,
    requests: structuredClone(transferRequests),
    placements: structuredClone(planSeed.placements),
    planHistory: [],
    suggestions: Object.fromEntries(demoEvent.suggestions.map((sg) => [sg.id, 'open' as const])),
    suggestionHistory: [],
    droppedEnrollments: [],
    keptEnrollments: [],
    overview: { view: 'matrix', school: student.targetSchool, tab: 'cs', bothOnly: false },
  }
}

export type Action =
  | { type: 'RESET' }
  | { type: 'FIRE_EVENT' }
  | { type: 'HIDE_NOTIFICATION' }
  | { type: 'MOVE'; token: string; to: QuarterId | null; index?: number; label: string }
  | { type: 'UNDO_MOVE' }
  | { type: 'APPLY_SUGGESTION'; id: string }
  | { type: 'DISMISS_SUGGESTION'; id: string }
  | { type: 'ACCEPT_ALL' }
  | { type: 'UNDO_SUGGESTION' }
  | { type: 'ADD_REQUEST'; request: TransferRequest }
  | { type: 'SET_OVERVIEW'; patch: Partial<OverviewUi> }

function movePlacement(placements: Record<string, string[]>, token: string, to: QuarterId | null, index?: number) {
  const next = Object.fromEntries(Object.entries(placements).map(([q, list]) => [q, list.filter((t) => t !== token)]))
  if (to) {
    const list = next[to] ?? []
    const at = index === undefined ? list.length : Math.max(0, Math.min(index, list.length))
    list.splice(at, 0, token)
    next[to] = list
  }
  return next
}

function applySuggestion(s: AppState, id: string): AppState {
  const sg = demoEvent.suggestions.find((x) => x.id === id)
  if (!sg || s.suggestions[id] !== 'open') return s
  let next = { ...s, suggestions: { ...s.suggestions, [id]: 'applied' as const }, suggestionHistory: [...s.suggestionHistory, id] }
  if (sg.kind === 'move' && sg.to) next = { ...next, placements: movePlacement(next.placements, sg.course, sg.to) }
  if (sg.kind === 'drop_enrollment') next = { ...next, droppedEnrollments: [...next.droppedEnrollments, sg.course] }
  return next
}

function reducer(s: AppState, a: Action): AppState {
  switch (a.type) {
    case 'RESET':
      return seedState()
    case 'FIRE_EVENT': {
      if (s.eventFired) return { ...s, notificationVisible: true }
      // Official decision applies automatically (A6 Q3); plan moves stay as suggestions.
      const requests = s.requests.map((r) =>
        r.id === demoEvent.requestId
          ? { ...r, stage: 'decided' as const, decision: 'approved' as const, dates: { ...r.dates, decided: TODAY } }
          : r,
      )
      return { ...s, eventFired: true, notificationVisible: true, requests }
    }
    case 'HIDE_NOTIFICATION':
      return { ...s, notificationVisible: false }
    case 'MOVE': {
      const next = movePlacement(s.placements, a.token, a.to, a.index)
      return { ...s, placements: next, planHistory: [...s.planHistory, { placements: s.placements, label: a.label }] }
    }
    case 'UNDO_MOVE': {
      const last = s.planHistory.at(-1)
      if (!last) return s
      return { ...s, placements: last.placements, planHistory: s.planHistory.slice(0, -1) }
    }
    case 'APPLY_SUGGESTION':
      return applySuggestion(s, a.id)
    case 'DISMISS_SUGGESTION': {
      const sg = demoEvent.suggestions.find((x) => x.id === a.id)
      if (!sg || s.suggestions[a.id] !== 'open') return s
      const kept = sg.kind === 'drop_enrollment' ? [...s.keptEnrollments, sg.course] : s.keptEnrollments
      return {
        ...s,
        suggestions: { ...s.suggestions, [a.id]: 'dismissed' },
        suggestionHistory: [...s.suggestionHistory, a.id],
        keptEnrollments: kept,
      }
    }
    case 'ACCEPT_ALL':
      return demoEvent.suggestions.reduce((acc, sg) => applySuggestion(acc, sg.id), s)
    case 'UNDO_SUGGESTION': {
      const id = s.suggestionHistory.at(-1)
      const sg = demoEvent.suggestions.find((x) => x.id === id)
      if (!id || !sg) return s
      const was = s.suggestions[id]
      let next: AppState = {
        ...s,
        suggestions: { ...s.suggestions, [id]: 'open' },
        suggestionHistory: s.suggestionHistory.slice(0, -1),
      }
      if (was === 'applied' && sg.kind === 'move' && sg.from) {
        next = { ...next, placements: movePlacement(next.placements, sg.course, sg.from) }
      }
      if (sg.kind === 'drop_enrollment') {
        next = {
          ...next,
          droppedEnrollments: next.droppedEnrollments.filter((c) => c !== sg.course),
          keptEnrollments: next.keptEnrollments.filter((c) => c !== sg.course),
        }
      }
      return next
    }
    case 'ADD_REQUEST':
      return { ...s, requests: [...s.requests, a.request] }
    case 'SET_OVERVIEW':
      return { ...s, overview: { ...s.overview, ...a.patch } }
  }
}

const Ctx = createContext<{ state: AppState; dispatch: Dispatch<Action> } | null>(null)

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, seedState)
  const value = useMemo(() => ({ state, dispatch }), [state])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useApp() {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error('useApp must be used inside AppStateProvider')
  return ctx
}
