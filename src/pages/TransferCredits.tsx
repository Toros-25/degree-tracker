import { useCallback, useState } from 'react'
import { CheckCircle2, Plus } from 'lucide-react'
import { useSearchParams } from 'react-router-dom'
import { duplicateFollowUp, requestFollowUp, type Draft } from '../data/drafts'
import type { TransferRequest } from '../data/types'
import { useApp } from '../state/AppState'
import { isUndecided } from '../state/selectors'
import { FollowUpModal } from '../components/FollowUpModal'
import { Button } from '../components/ui/Button'
import { cx } from '../components/ui/cx'
import { NewRequestModal, blankPrefill, prefillFrom, type RequestPrefill } from './transfer/NewRequestModal'
import { PastApprovals } from './transfer/PastApprovals'
import { RequestCard } from './transfer/RequestCard'
import { RequestPanel } from './transfer/RequestPanel'

type Filter = 'all' | 'open' | 'decided'

/** Transfer Credits — N2, N3 (Sketches D + E). */
export default function TransferCredits() {
  const { state, dispatch } = useApp()
  const [params, setParams] = useSearchParams()
  const tab = params.get('tab') === 'search' ? 'search' : 'requests'
  const [filter, setFilter] = useState<Filter>('all')
  const [selectedId, setSelectedId] = useState<string>(
    () => params.get('request') ?? state.requests.find(isUndecided)?.id ?? state.requests[0].id,
  )
  const [draft, setDraft] = useState<{ draft: Draft; title: string } | null>(null)
  const [prefill, setPrefill] = useState<RequestPrefill | null>(null)
  const [justAdded, setJustAdded] = useState<string | null>(null)
  const closeDraft = useCallback(() => setDraft(null), [])
  const closePrefill = useCallback(() => setPrefill(null), [])

  const setTab = (t: 'requests' | 'search') => setParams(t === 'search' ? { tab: 'search' } : {}, { replace: true })
  const counts = {
    all: state.requests.length,
    open: state.requests.filter(isUndecided).length,
    decided: state.requests.filter((r) => !isUndecided(r)).length,
  }
  const shown = state.requests.filter((r) => filter === 'all' || (filter === 'open' ? isUndecided(r) : !isUndecided(r)))
  const selected = state.requests.find((r) => r.id === selectedId) ?? state.requests[0]

  const openDuplicate = (r: TransferRequest, code: string) => setDraft({ draft: duplicateFollowUp(r, code), title: `Check with ${r.dept}` })
  const openRequest = (r: TransferRequest) => {
    setSelectedId(r.id)
    setFilter('all')
    setTab('requests')
  }

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[32px] font-bold leading-tight tracking-tight">Transfer credits</h1>
          <p className="text-[15px] text-muted">Where each request stands, who has it, and what past students got approved</p>
        </div>
        <Button onClick={() => setPrefill(blankPrefill)}>
          <Plus size={18} aria-hidden /> New request
        </Button>
      </div>

      <div role="tablist" aria-label="Transfer credits" className="mb-5 flex gap-1 border-b border-line">
        {(
          [
            ['requests', `My requests (${counts.all})`],
            ['search', 'Search past approvals'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            role="tab"
            aria-selected={tab === id}
            onClick={() => setTab(id)}
            className={cx(
              '-mb-px border-b-[3px] px-4 py-2.5 text-[16px] font-semibold',
              tab === id ? 'border-nu-600 text-nu-700' : 'border-transparent text-muted hover:text-ink',
            )}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'requests' ? (
        <div className="grid items-start gap-5 lg:grid-cols-[1fr_380px]">
          <div>
            <div className="mb-3 flex flex-wrap items-center gap-2" role="group" aria-label="Filter requests">
              {(
                [
                  ['all', 'All'],
                  ['open', 'In review'],
                  ['decided', 'Decided'],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  aria-pressed={filter === id}
                  onClick={() => setFilter(id)}
                  className={cx(
                    'rounded-full border px-3.5 py-1.5 text-sm font-semibold',
                    filter === id ? 'border-ink bg-ink text-white' : 'border-line-strong bg-white text-ink hover:bg-sand-150',
                  )}
                >
                  {label} <span className="opacity-75">{counts[id]}</span>
                </button>
              ))}
              <span className="ml-1 text-sm text-muted">“In review” includes anything not decided yet.</span>
            </div>
            {justAdded && (
              <p className="animate-fade-in mb-3 flex items-center gap-2 rounded-lg border border-nu-200 bg-nu-50 px-4 py-2.5 text-[15px]">
                <CheckCircle2 size={18} className="text-nu-600" aria-hidden />
                Added <strong>{justAdded}</strong> to your requests. In this prototype nothing is sent.
              </p>
            )}
            <div className="space-y-3">
              {shown.map((r) => (
                <RequestCard
                  key={r.id}
                  request={r}
                  selected={r.id === selected.id}
                  onSelect={() => setSelectedId(r.id)}
                  onDuplicate={(code) => openDuplicate(r, code)}
                />
              ))}
            </div>
          </div>
          <RequestPanel
            request={selected}
            onFollowUp={() => setDraft({ draft: requestFollowUp(selected), title: 'Send follow-up' })}
            onDuplicate={(code) => openDuplicate(selected, code)}
          />
        </div>
      ) : (
        <PastApprovals onStart={(p) => setPrefill(prefillFrom(p))} onOpenRequest={openRequest} />
      )}

      <FollowUpModal draft={draft?.draft ?? null} title={draft?.title} onClose={closeDraft} />
      <NewRequestModal
        prefill={prefill}
        onClose={closePrefill}
        onSave={(r) => {
          dispatch({ type: 'ADD_REQUEST', request: r })
          setPrefill(null)
          setJustAdded(`${r.from.short} ${r.from.code} → ${r.to.join(' & ')}`)
          openRequest(r)
        }}
      />
    </div>
  )
}
