import type { ButtonHTMLAttributes } from 'react'
import { cx } from './cx'

type Variant = 'primary' | 'secondary' | 'ghost' | 'warn'

const variants: Record<Variant, string> = {
  primary: 'bg-nu-600 text-white border-nu-600 hover:bg-nu-700 hover:border-nu-700',
  secondary: 'bg-white text-nu-700 border-nu-600 hover:bg-nu-50',
  ghost: 'bg-transparent text-nu-700 border-transparent hover:bg-nu-50',
  warn: 'bg-warn-400 text-warn-900 border-warn-400 hover:bg-warn-200 hover:border-warn-200',
}

export function Button({
  variant = 'primary',
  size = 'md',
  className,
  type = 'button',
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: 'sm' | 'md' | 'lg' }) {
  return (
    <button
      type={type}
      className={cx(
        'inline-flex items-center justify-center gap-2 rounded-lg border font-semibold transition-colors',
        'disabled:cursor-not-allowed disabled:opacity-50',
        size === 'sm' && 'px-3 py-1.5 text-sm',
        size === 'md' && 'px-4 py-2 text-[15px]',
        size === 'lg' && 'px-5 py-3 text-base',
        variants[variant],
        className,
      )}
      {...rest}
    />
  )
}
