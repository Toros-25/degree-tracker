import { useMemo, useState } from 'react'
import { ArrowRight, Search, X } from 'lucide-react'
import { precedents } from '../../data/alex'
import type { Precedent, TransferRequest } from '../../data/types'
import { useApp } from '../../state/AppState'
import { precedentDecision, requestBadgeLabel, type PrecedentDecision } from '../../state/selectors'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { cx } from '../../components/ui/cx'

const uniq = <T,>(xs: T[]) => [...new Set(xs)]

function DecisionBadge({ p }: { p: Precedent }) {
  const d = precedentDecision(p)
  if (d === 'mixed') return <Badge tone="pending" size="sm">Mixed</Badge>
  return (
    <Badge tone={d === 'approved' ? 'done' : 'not_started'} size="sm">
      {d === 'approved' ? 'Approved' : 'Denied'} {p.lastYear}
    </Badge>
  )
}

function FilterSelect({ label, value, options, onChange }: { label: string; value: string; options: string[]; onChange: (v: string) => void }) {
  return (
    <label className={cx('inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-sm font-medium', value ? 'border-nu-600 bg-nu-50 text-nu-700' : 'border-line-strong bg-white text-ink')}>
      <span>{label}:</span>
      <select value={value} onChange={(e) => onChange(e.target.value)} className="cursor-pointer bg-transparent font-semibold outline-none">
        <option value="">All</option>
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
    </label>
  )
}

/** Search past approvals (Sketch E): precedent table, Mixed flagged orange, course history, pre-filled request. */
export function PastApprovals({ onStart, onOpenRequest }: { onStart: (p: Precedent) => void; onOpenRequest: (r: TransferRequest) => void }) {
  const { state } = useApp()
  const [query, setQuery] = useState('University of Toronto CSC')
  const [inst, setInst] = useState('')
  const [dept, setDept] = useState('')
  const [decision, setDecision] = useState('')
  const [year, setYear] = useState('')
  const [selectedId, setSelectedId] = useState('p-csc263')

  const results = useMemo(() => {
    const tokens = query.toLowerCase().split(/\s+/).filter(Boolean)
    return precedents.filter((p) => {
      const hay = `${p.institution} ${p.short} ${p.code} ${p.title} ${p.nuEquivalent ?? ''} ${p.countsToward}`.toLowerCase()
      return (
        tokens.every((t) => hay.includes(t)) &&
        (!inst || p.short === inst) &&
        (!dept || p.dept === dept) &&
        (!decision || precedentDecision(p) === (decision.toLowerCase() as PrecedentDecision)) &&
        (!year || String(p.lastYear) === year)
      )
    })
  }, [query, inst, dept, decision, year])

  const selected = precedents.find((p) => p.id === selectedId)
  const existing = selected && state.requests.find((r) => r.from.code === selected.code && r.from.institution === selected.institution)
  const anyFilter = inst || dept || decision || year

  return (
    <div className="grid items-start gap-5 lg:grid-cols-[1fr_380px]">
      <div>
        <label className="flex items-center gap-3 rounded-xl border-2 border-ink bg-white px-4 py-3 focus-within:border-nu-600">
          <Search size={22} className="text-muted" aria-hidden />
          <span className="sr-only">Search a course from another school</span>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search a course from another school…"
            className="flex-1 bg-transparent text-lg outline-none"
          />
          {query && (
            <button onClick={() => setQuery('')} aria-label="Clear search" className="rounded p-1 text-muted hover:bg-sand-150">
              <X size={18} />
            </button>
          )}
        </label>
        <div className="mb-3 mt-3 flex flex-wrap items-center gap-2">
          <FilterSelect label="Institution" value={inst} onChange={setInst} options={uniq(precedents.map((p) => p.short))} />
          <FilterSelect label="NU department" value={dept} onChange={setDept} options={uniq(precedents.map((p) => p.dept))} />
          <FilterSelect label="Decision" value={decision} onChange={setDecision} options={['Approved', 'Denied', 'Mixed']} />
          <FilterSelect label="Year" value={year} onChange={setYear} options={uniq(precedents.map((p) => String(p.lastYear))).sort().reverse()} />
          {anyFilter && (
            <Button variant="ghost" size="sm" onClick={() => (setInst(''), setDept(''), setDecision(''), setYear(''))}>
              Clear filters
            </Button>
          )}
        </div>
        <p className="mb-2 text-[15px] text-muted">
          {results.length} past decision{results.length === 1 ? '' : 's'} found · <span className="font-semibold text-warn-700">Mixed</span> = approved
          some times, denied others. Check the note before you apply.
        </p>
        <div className="overflow-hidden rounded-xl border border-line bg-white">
          <table className="w-full border-collapse text-left text-[15px]">
            <thead>
              <tr className="bg-sand-150 text-xs font-bold uppercase tracking-wider text-muted">
                <th className="px-4 py-2.5">Other school's course</th>
                <th className="px-3 py-2.5">NU equivalent</th>
                <th className="px-3 py-2.5">Counts toward</th>
                <th className="px-3 py-2.5">Last decision</th>
                <th className="px-3 py-2.5">Times approved</th>
              </tr>
            </thead>
            <tbody>
              {results.map((p) => {
                const mixed = precedentDecision(p) === 'mixed'
                const isSel = p.id === selectedId
                return (
                  <tr
                    key={p.id}
                    onClick={() => setSelectedId(p.id)}
                    className={cx(
                      'cursor-pointer border-t border-line',
                      mixed && 'bg-warn-50',
                      isSel ? 'outline outline-2 -outline-offset-2 outline-ink' : 'hover:bg-nu-50/60',
                      p.approved === 0 && 'text-muted',
                    )}
                  >
                    <td className={cx('px-4 py-3', mixed && 'border-l-[5px] border-warn-400 pl-3')}>
                      <button onClick={() => setSelectedId(p.id)} className="text-left font-semibold hover:underline" aria-pressed={isSel}>
                        {p.short} {p.code}
                      </button>
                    </td>
                    <td className="px-3 py-3">{p.nuEquivalent ?? '—'}</td>
                    <td className="px-3 py-3">{p.countsToward}</td>
                    <td className="px-3 py-3">
                      <DecisionBadge p={p} />
                    </td>
                    <td className="px-3 py-3 font-semibold">{mixed ? `${p.approved} approved / ${p.denied} denied` : p.approved}</td>
                  </tr>
                )
              })}
              {results.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-6 text-center text-muted">
                    No past decisions match. You can still start a new request.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <aside className="sticky top-24 rounded-xl border border-line bg-panel p-5">
        {selected ? (
          <>
            <p className="text-xs font-bold uppercase tracking-wider text-muted">Course history</p>
            <h2 className="mb-1 mt-1 text-lg font-bold">
              {selected.short} {selected.code} → {selected.nuEquivalent ?? 'general credit'}
            </h2>
            <p className="mb-4 text-sm text-muted">{selected.title}</p>
            <p className="mb-1.5 text-sm text-muted">Decisions</p>
            <div className="mb-4 flex gap-2">
              <Badge tone="done">{selected.approved} approved</Badge>
              <Badge tone="not_started">{selected.denied} denied</Badge>
            </div>
            {selected.note && (
              <>
                <p className="mb-1.5 text-sm text-muted">Note</p>
                <p className={cx('mb-5 border-l-4 px-3 py-2 text-[15px]', precedentDecision(selected) === 'mixed' ? 'border-warn-400 bg-warn-50' : 'border-nu-300 bg-sand-150')}>
                  {selected.note}
                </p>
              </>
            )}
            {existing ? (
              <div className="rounded-lg border border-line bg-white p-3 text-[15px]">
                <p className="mb-2">You already have a request for this course: <strong>{requestBadgeLabel(existing)}</strong>.</p>
                <Button variant="secondary" size="sm" onClick={() => onOpenRequest(existing)}>
                  Open my request <ArrowRight size={16} aria-hidden />
                </Button>
              </div>
            ) : selected.nuEquivalent ? (
              <Button size="lg" className="w-full" onClick={() => onStart(selected)}>
                Start a request for this course <ArrowRight size={18} aria-hidden />
              </Button>
            ) : (
              <p className="text-[15px] text-muted">There is no Northwestern equivalent, so this course would count as general credit only.</p>
            )}
          </>
        ) : (
          <p className="text-[15px] text-muted">Select a course to see its history.</p>
        )}
      </aside>
    </div>
  )
}
