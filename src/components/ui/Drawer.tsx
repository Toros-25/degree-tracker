import { useEffect, useRef, type ReactNode } from 'react'
import { X } from 'lucide-react'

/** Right-side detail drawer (progressive disclosure). One drawer style used everywhere. */
export function Drawer({
  open,
  onClose,
  eyebrow,
  title,
  children,
  footer,
}: {
  open: boolean
  onClose: () => void
  eyebrow?: string
  title: ReactNode
  children: ReactNode
  footer?: ReactNode
}) {
  const panel = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    panel.current?.focus()
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null
  return (
    <div className="fixed inset-0 z-40 overflow-hidden">
      <div className="absolute inset-0 bg-ink/25" onClick={onClose} aria-hidden />
      <aside
        ref={panel}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        className="animate-slide-in-right absolute inset-y-0 right-0 flex w-full max-w-[460px] flex-col border-l border-line bg-panel shadow-2xl outline-none"
      >
        <header className="flex items-start justify-between gap-4 border-b border-line px-6 py-5">
          <div>
            {eyebrow && <p className="mb-1 text-xs font-bold uppercase tracking-wider text-muted">{eyebrow}</p>}
            <h2 className="text-xl font-bold leading-snug">{title}</h2>
          </div>
          <button onClick={onClose} className="rounded-md p-1.5 text-muted hover:bg-sand-150 hover:text-ink" aria-label="Close">
            <X size={20} />
          </button>
        </header>
        <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>
        {footer && <footer className="border-t border-line px-6 py-4">{footer}</footer>}
      </aside>
    </div>
  )
}
