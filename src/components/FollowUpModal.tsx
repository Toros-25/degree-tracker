import { useEffect, useState } from 'react'
import { Check, Copy, Info } from 'lucide-react'
import type { Draft } from '../data/drafts'
import { Button } from './ui/Button'
import { Modal } from './ui/Modal'

async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    const ta = document.createElement('textarea')
    ta.value = text
    document.body.appendChild(ta)
    ta.select()
    const ok = document.execCommand('copy')
    ta.remove()
    return ok
  }
}

/** Pre-filled message to the right office. Copy only — the prototype never sends anything. */
export function FollowUpModal({ draft, onClose, title = 'Send follow-up' }: { draft: Draft | null; onClose: () => void; title?: string }) {
  const [body, setBody] = useState('')
  const [copied, setCopied] = useState<boolean | null>(null)
  useEffect(() => {
    setBody(draft?.body ?? '')
    setCopied(null)
  }, [draft])

  if (!draft) return null
  return (
    <Modal
      open
      onClose={onClose}
      title={title}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Close
          </Button>
          <Button
            onClick={async () => {
              setCopied(await copyText(`Subject: ${draft.subject}\n\n${body}`))
            }}
          >
            {copied ? <Check size={18} aria-hidden /> : <Copy size={18} aria-hidden />}
            {copied ? 'Copied' : 'Copy message'}
          </Button>
        </>
      }
    >
      <dl className="mb-4 grid grid-cols-[80px_1fr] gap-y-2 text-[15px]">
        <dt className="font-semibold text-muted">To</dt>
        <dd>
          <span className="font-semibold">{draft.to.name}</span>
          <span className="text-muted"> · {draft.to.role}</span>
        </dd>
        <dt className="font-semibold text-muted">Subject</dt>
        <dd>{draft.subject}</dd>
      </dl>
      <label htmlFor="followup-body" className="mb-1 block text-sm font-semibold text-muted">
        Message (you can edit before copying)
      </label>
      <textarea
        id="followup-body"
        value={body}
        onChange={(e) => {
          setBody(e.target.value)
          setCopied(null)
        }}
        rows={11}
        className="w-full resize-y rounded-lg border border-line-strong bg-white p-3 text-[15px] leading-relaxed outline-none focus:border-nu-600"
      />
      {copied === false && (
        <p className="mt-2 text-sm font-semibold text-warn-700">Couldn't copy automatically. Select the message and press ⌘C / Ctrl+C.</p>
      )}
      <p className="mt-3 flex items-center gap-2 text-sm text-muted">
        <Info size={16} aria-hidden />
        Nothing is sent from this prototype. Copy the message into your email.
      </p>
    </Modal>
  )
}
