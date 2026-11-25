import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'

export interface ToastMessage {
  text: ReactNode
  action?: { label: string; onClick: () => void }
}

/** Small transient message, bottom-center. Returns [element, show]. */
export function useToast(ms = 4500): [ReactNode, (t: ToastMessage) => void] {
  const [toast, setToast] = useState<ToastMessage | null>(null)
  const timer = useRef<number | undefined>(undefined)
  const show = useCallback(
    (t: ToastMessage) => {
      setToast(t)
      window.clearTimeout(timer.current)
      timer.current = window.setTimeout(() => setToast(null), ms)
    },
    [ms],
  )
  useEffect(() => () => window.clearTimeout(timer.current), [])

  const el = toast ? (
    <div role="status" className="animate-fade-in fixed bottom-24 left-1/2 z-50 flex -translate-x-1/2 items-center gap-4 rounded-xl bg-ink px-5 py-3 text-[15px] text-white shadow-xl">
      <span>{toast.text}</span>
      {toast.action && (
        <button
          onClick={() => {
            toast.action!.onClick()
            setToast(null)
          }}
          className="font-bold text-nu-200 underline underline-offset-2 hover:text-white"
        >
          {toast.action.label}
        </button>
      )}
    </div>
  ) : null
  return [el, show]
}
