import type { TransferRequest } from '../../data/types'
import { STAGES, formatDate, stageNames } from '../../state/selectors'
import { cx } from '../../components/ui/cx'

const dateFor = (r: TransferRequest, i: number) =>
  [r.dates.submitted, r.dates.received, r.dates.inReview, r.dates.decided][i]

/** Package-style status timeline (Sketch D): Submitted → Received by dept → In review → Decided. */
export function Timeline({ request }: { request: TransferRequest }) {
  const current = STAGES.indexOf(request.stage)
  const decided = request.stage === 'decided'
  return (
    <ol className="grid w-full grid-cols-4" aria-label={`Status: ${stageNames[request.stage]}`}>
      {STAGES.map((stage, i) => {
        const done = i < current || decided
        const isCurrent = i === current && !decided
        const date = dateFor(request, i)
        return (
          <li key={stage} className="relative flex flex-col items-center text-center" aria-current={isCurrent ? 'step' : undefined}>
            {i > 0 && (
              <span
                aria-hidden
                className={cx(
                  'absolute right-1/2 top-[9px] h-[3px] w-full',
                  done || isCurrent ? (isCurrent ? 'bg-warn-400' : 'bg-nu-600') : 'bg-sand-250',
                )}
              />
            )}
            <span
              aria-hidden
              className={cx(
                'relative z-10 h-[21px] w-[21px] rounded-full border-[3px]',
                done && 'border-nu-600 bg-nu-600',
                isCurrent && 'border-warn-400 bg-warn-400 ring-4 ring-warn-100',
                !done && !isCurrent && 'border-sand-250 bg-white',
              )}
            />
            <span className={cx('mt-1.5 text-xs leading-tight', isCurrent || (decided && i === 3) ? 'font-bold text-ink' : 'text-muted')}>
              {stageNames[stage]}
            </span>
            <span className="text-[11px] text-muted">{date && (done || isCurrent) ? formatDate(date) : ' '}</span>
          </li>
        )
      })}
    </ol>
  )
}
