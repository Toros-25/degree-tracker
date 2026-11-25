import { useCallback, useMemo, useState } from 'react'
import { AlertTriangle, ArrowRight, CheckCircle2, Globe2, Info, Plane } from 'lucide-react'
import { Link } from 'react-router-dom'
import { CURRENT_QUARTER, abroadPrograms, enrolledNow, planSeed, student } from '../data/alex'
import { abroadEvaluationDraft, type Draft } from '../data/drafts'
import type { AbroadProgram } from '../data/types'
import { useApp } from '../state/AppState'
import { countingCourses, previewAbroad, quarterLabel, tokenName } from '../state/selectors'
import { FollowUpModal } from '../components/FollowUpModal'
import { Badge } from '../components/ui/Badge'
import { Card } from '../components/ui/Card'
import { cx } from '../components/ui/cx'

const uniq = <T,>(xs: T[]) => [...new Set(xs)]

function ProgramCard({ p, selected, onSelect }: { p: AbroadProgram; selected: boolean; onSelect: () => void }) {
  const count = countingCourses(p).length
  const pending = p.courses.filter((c) => c.status === 'not_evaluated').length
  return (
    <button
      onClick={onSelect}
      aria-pressed={selected}
      className={cx(
        'w-full rounded-xl border bg-white p-4 text-left transition-shadow',
        selected ? 'border-2 border-ink shadow-md' : 'border-line hover:shadow-sm',
      )}
    >
      <p className="font-bold leading-snug">{p.name}</p>
      <p className="mb-2 text-sm text-muted">
        {p.city} · {quarterLabel(p.quarter)}
      </p>
      <span className="flex flex-wrap items-center gap-2">
        <Badge tone={count ? 'new' : 'not_started'} size="sm">
          {count} course{count === 1 ? ' counts' : 's count'} toward CS/Stats
        </Badge>
        {pending > 0 && <span className="text-xs text-muted">+{pending} not evaluated</span>}
      </span>
    </button>
  )
}

/** Study Abroad Course Finder (Sketch H) — N2 · T3. Nice-to-have. */
export default function StudyAbroad() {
  const { state } = useApp()
  const [region, setRegion] = useState('')
  const [term, setTerm] = useState('')
  const [selectedId, setSelectedId] = useState(abroadPrograms[0].id)
  const [draft, setDraft] = useState<Draft | null>(null)
  const closeDraft = useCallback(() => setDraft(null), [])

  const shown = abroadPrograms
    .filter((p) => (!region || p.region === region) && (!term || p.quarter === term))
    .sort((a, b) => countingCourses(b).length - countingCourses(a).length)
  const program = abroadPrograms.find((p) => p.id === selectedId)!
  const preview = useMemo(() => previewAbroad(state, program), [state, program])
  const takenTitles = new Set(preview.taken.map((t) => t.course.title))

  const select = 'cursor-pointer rounded-full border border-line-strong bg-white px-3 py-1.5 text-sm font-medium outline-none focus:border-nu-600'

  return (
    <div>
      <div className="mb-5">
        <h1 className="text-[32px] font-bold leading-tight tracking-tight">Study abroad</h1>
        <p className="text-[15px] text-muted">Compare partner programs by what counts toward your majors, and see what a quarter away does to your plan</p>
      </div>

      <div className="grid items-start gap-5 lg:grid-cols-[340px_1fr]">
        <aside>
          <p className="mb-2 text-xs font-bold uppercase tracking-wider text-muted">Partner programs</p>
          <div className="mb-3 flex flex-wrap gap-2">
            <select aria-label="Region" value={region} onChange={(e) => setRegion(e.target.value)} className={select}>
              <option value="">Region: all</option>
              {uniq(abroadPrograms.map((p) => p.region)).map((r) => (
                <option key={r}>{r}</option>
              ))}
            </select>
            <select aria-label="Term" value={term} onChange={(e) => setTerm(e.target.value)} className={select}>
              <option value="">Term: all</option>
              {uniq(abroadPrograms.map((p) => p.quarter)).map((q) => (
                <option key={q} value={q}>
                  {quarterLabel(q)}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-3">
            {shown.map((p) => (
              <ProgramCard key={p.id} p={p} selected={p.id === selectedId} onSelect={() => setSelectedId(p.id)} />
            ))}
            {shown.length === 0 && <p className="text-[15px] text-muted">No programs match these filters.</p>}
          </div>
        </aside>

        <div className="space-y-5">
          <Card className="overflow-hidden">
            <div className="px-5 pb-3 pt-4">
              <h2 className="text-2xl font-bold">{program.name}</h2>
              <p className="text-[15px] text-muted">
                {program.city} · {quarterLabel(program.quarter)} · courses that match your majors
              </p>
            </div>
            <table className="w-full border-collapse text-left text-[15px]">
              <thead>
                <tr className="border-y border-line bg-sand-150 text-xs font-bold uppercase tracking-wider text-muted">
                  <th className="px-5 py-2.5">Course abroad</th>
                  <th className="px-3 py-2.5">NU equivalent</th>
                  <th className="px-3 py-2.5">Counts toward</th>
                  <th className="px-3 py-2.5">Status</th>
                </tr>
              </thead>
              <tbody>
                {program.courses.map((c) => (
                  <tr key={c.title} className="border-t border-line align-top">
                    <td className="px-5 py-3 font-semibold">
                      {c.title}
                      {takenTitles.has(c.title) && <span className="block text-xs font-medium text-nu-700">In the preview below</span>}
                    </td>
                    <td className="px-3 py-3">{c.nuEquivalent ?? (c.fills ? 'Elective slot' : '—')}</td>
                    <td className={cx('px-3 py-3', c.status === 'general' && 'text-muted')}>{c.countsToward}</td>
                    <td className="px-3 py-3">
                      {c.status === 'pre_approved' && (
                        <Badge tone="done" size="sm">
                          Pre-approved
                        </Badge>
                      )}
                      {c.status === 'not_evaluated' && (
                        <span className="flex flex-wrap items-center gap-2">
                          <Badge tone="not_started" size="sm">
                            Not yet evaluated
                          </Badge>
                          <button
                            onClick={() => setDraft(abroadEvaluationDraft(program, c, quarterLabel(program.quarter)))}
                            className="inline-flex items-center gap-1 text-sm font-semibold text-nu-700 underline underline-offset-2"
                          >
                            Request evaluation <ArrowRight size={14} aria-hidden />
                          </button>
                        </span>
                      )}
                      {c.status === 'general' && <span className="text-muted">—</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>

          <Card className={cx('border-2 p-5', preview.ok ? 'border-nu-600' : 'border-warn-400')}>
            <p className="flex flex-wrap items-center gap-2 text-lg">
              {preview.ok ? (
                <CheckCircle2 size={22} className="text-nu-600" aria-hidden />
              ) : (
                <AlertTriangle size={22} className="text-warn-700" aria-hidden />
              )}
              If you go {quarterLabel(program.quarter)}:{' '}
              {preview.ok ? (
                <strong className="text-nu-700">graduation date stays {student.expectedGrad} ✓</strong>
              ) : (
                <strong className="text-warn-700">graduation in {student.expectedGrad} is at risk</strong>
              )}
            </p>
            {!preview.ok && <p className="mt-1 pl-8 text-[15px] text-warn-900">{preview.reason}</p>}

            <ol className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-6" aria-label="Plan preview by quarter">
              <li className="rounded-lg bg-sand-150 px-3 py-2">
                <p className="text-sm font-semibold">{quarterLabel(CURRENT_QUARTER)}</p>
                <p className="text-xs text-muted">{enrolledNow.length} courses · now</p>
              </li>
              {planSeed.quarters.map((q) => {
                const abroad = q.id === program.quarter
                const n = (preview.placements[q.id] ?? []).length
                return (
                  <li
                    key={q.id}
                    className={cx('rounded-lg px-3 py-2', abroad ? 'border-2 border-nu-600 bg-nu-50 text-nu-800' : 'bg-sand-150')}
                  >
                    <p className="text-sm font-semibold">{q.label}</p>
                    <p className="text-xs">
                      {abroad ? (
                        <span className="inline-flex items-center gap-1 font-semibold">
                          <Plane size={12} aria-hidden /> Abroad · {program.city.split(',')[0]}
                        </span>
                      ) : (
                        <span className="text-muted">
                          {n} course{n === 1 ? '' : 's'}
                        </span>
                      )}
                    </p>
                  </li>
                )
              })}
            </ol>

            <div className="mt-4 grid gap-4 text-[15px] md:grid-cols-2">
              <div>
                <p className="mb-1.5 text-xs font-bold uppercase tracking-wider text-muted">Taken abroad ({preview.taken.length})</p>
                {preview.taken.length ? (
                  <ul className="space-y-1">
                    {preview.taken.map((t) => (
                      <li key={t.token}>
                        {t.course.title} → <strong>{tokenName(t.token)}</strong>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-muted">No pre-approved courses that you still need.</p>
                )}
              </div>
              <div>
                <p className="mb-1.5 text-xs font-bold uppercase tracking-wider text-muted">Moves in your plan ({preview.moved.length})</p>
                {preview.moved.length ? (
                  <ul className="space-y-1">
                    {preview.moved.map((m) => (
                      <li key={m.token} className={cx(!m.to && 'font-semibold text-warn-700')}>
                        {tokenName(m.token)}: {quarterLabel(m.from)} → {m.to ? quarterLabel(m.to) : 'no room'}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-muted">Nothing needs to move.</p>
                )}
                {preview.newConflicts.length > 1 && (
                  <p className="mt-1 text-sm text-warn-700">+{preview.newConflicts.length - 1} more planner conflict(s)</p>
                )}
              </div>
            </div>
            <p className="mt-4 flex items-start gap-2 text-sm text-muted">
              <Info size={16} className="mt-0.5 shrink-0" aria-hidden />
              Preview only, based on your current plan. Your plan doesn't change.{' '}
              <Link to="/planner" className="inline-flex items-center gap-1 font-semibold text-nu-700 underline underline-offset-2">
                Open planner <Globe2 size={14} aria-hidden />
              </Link>
            </p>
          </Card>
        </div>
      </div>
      <FollowUpModal draft={draft} title="Request evaluation" onClose={closeDraft} />
    </div>
  )
}
