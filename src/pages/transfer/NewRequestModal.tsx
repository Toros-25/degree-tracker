import { useEffect, useState, type FormEvent } from 'react'
import { Info } from 'lucide-react'
import { TODAY, contacts } from '../../data/alex'
import type { Precedent, TransferRequest } from '../../data/types'
import { Button } from '../../components/ui/Button'
import { Modal } from '../../components/ui/Modal'

export interface RequestPrefill {
  institution: string
  short: string
  code: string
  title: string
  nuEquivalent: string
  dept: string
  note: string
  precedent?: Precedent
}

export const blankPrefill: RequestPrefill = { institution: '', short: '', code: '', title: '', nuEquivalent: '', dept: 'Computer Science', note: '' }

export function prefillFrom(p: Precedent): RequestPrefill {
  return {
    institution: p.institution,
    short: p.short,
    code: p.code,
    title: p.title,
    nuEquivalent: p.nuEquivalent ?? '',
    dept: p.dept,
    note: p.note ? `Precedent: ${p.approved} approved / ${p.denied} denied. ${p.note}` : `Precedent: approved ${p.approved} of ${p.approved + p.denied} times.`,
    precedent: p,
  }
}

const departments = ['Computer Science', 'Statistics', 'Mathematics', 'Physics']
const officeFor: Record<string, string> = {
  'Computer Science': 'CS Undergraduate Office',
  Statistics: 'Statistics Undergraduate Office',
  Mathematics: 'Mathematics Undergraduate Office',
  Physics: 'Physics Department Advising',
}

const field = 'w-full rounded-lg border border-line-strong bg-white px-3 py-2 text-[15px] outline-none focus:border-nu-600'

/** New transfer request form — pre-filled from a past approval (Sketch E). Saved in memory only. */
export function NewRequestModal({ prefill, onClose, onSave }: { prefill: RequestPrefill | null; onClose: () => void; onSave: (r: TransferRequest) => void }) {
  const [f, setF] = useState<RequestPrefill>(blankPrefill)
  useEffect(() => {
    if (prefill) setF(prefill)
  }, [prefill])
  if (!prefill) return null

  const set = (k: keyof RequestPrefill) => (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value })
  const valid = f.institution.trim() && f.code.trim() && f.nuEquivalent.trim()

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!valid) return
    const p = f.precedent
    const handledBy = officeFor[f.dept] ?? contacts[0].name
    onSave({
      id: `req-new-${f.code.replace(/\W/g, '').toLowerCase()}-${Date.now()}`,
      from: { institution: f.institution.trim(), short: f.short.trim() || f.institution.trim(), code: f.code.trim(), title: f.title.trim() || f.code.trim() },
      to: f.nuEquivalent.split('&').map((x) => x.trim()).filter(Boolean),
      dept: f.dept,
      stage: 'submitted',
      dates: { submitted: TODAY },
      context: {
        handledBy,
        pastApprovals: p ? { approved: p.approved, total: p.approved + p.denied } : { approved: 0, total: 0 },
        typicalWait: '~2 weeks',
        typicalDays: 14,
        since: TODAY,
        action: { needed: true, text: 'Action: upload the syllabus so the department can review it' },
        backup: `If denied: take ${f.nuEquivalent.trim()} at Northwestern.`,
      },
    })
  }

  return (
    <Modal
      open
      onClose={onClose}
      title={prefill.precedent ? 'Start a request (pre-filled)' : 'New transfer credit request'}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="new-request" disabled={!valid}>
            Add to my requests
          </Button>
        </>
      }
    >
      <form id="new-request" onSubmit={submit} className="grid grid-cols-2 gap-x-4 gap-y-3">
        <label className="col-span-2 text-sm font-semibold text-muted">
          Other school
          <input className={field + ' mt-1 font-normal text-ink'} value={f.institution} onChange={set('institution')} required />
        </label>
        <label className="text-sm font-semibold text-muted">
          Course code
          <input className={field + ' mt-1 font-normal text-ink'} value={f.code} onChange={set('code')} required />
        </label>
        <label className="text-sm font-semibold text-muted">
          Course title
          <input className={field + ' mt-1 font-normal text-ink'} value={f.title} onChange={set('title')} />
        </label>
        <label className="text-sm font-semibold text-muted">
          Northwestern equivalent
          <input className={field + ' mt-1 font-normal text-ink'} value={f.nuEquivalent} onChange={set('nuEquivalent')} placeholder="e.g. COMP_SCI 214" required />
        </label>
        <label className="text-sm font-semibold text-muted">
          Department
          <select className={field + ' mt-1 font-normal text-ink'} value={f.dept} onChange={set('dept')}>
            {departments.map((d) => (
              <option key={d}>{d}</option>
            ))}
          </select>
        </label>
        <label className="col-span-2 text-sm font-semibold text-muted">
          Note to the department
          <textarea className={field + ' mt-1 font-normal text-ink'} rows={3} value={f.note} onChange={set('note')} />
        </label>
        {f.precedent && (
          <p className="col-span-2 rounded-lg bg-sand-150 px-3 py-2 text-sm text-muted">
            Filled in from past decisions for {f.precedent.short} {f.precedent.code}. Goes to {officeFor[f.dept]}.
          </p>
        )}
        <p className="col-span-2 flex items-center gap-2 text-sm text-muted">
          <Info size={16} aria-hidden /> Prototype: this adds the request to your list here. Nothing is sent.
        </p>
      </form>
    </Modal>
  )
}
