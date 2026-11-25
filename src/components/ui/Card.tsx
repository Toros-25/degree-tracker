import type { HTMLAttributes } from 'react'
import { cx } from './cx'

export function Card({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cx('rounded-xl border border-line bg-white shadow-[0_1px_2px_rgb(31_27_45/0.04)]', className)} {...rest} />
}
