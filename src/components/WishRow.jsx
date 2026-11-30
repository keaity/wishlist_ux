import { cn } from 'cn'
import { Check } from 'lucide-react'

import { Progress } from '@/components/ui/progress'
import { formatMoney, getPercent, sumDeposits } from '../lib/money'

export function WishRow({ wish, selected, onSelect }) {
  const saved = sumDeposits(wish)
  const percent = getPercent(wish)
  const isBought = wish.status === 'bought'

  return (
    <button
      type="button"
      className={cn(
        'w-full rounded-[20px] bg-card px-4 py-3.5 text-left text-card-foreground',
        'transition-[background-color,translate] duration-150 ease-out motion-reduce:transition-none',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
        !selected && !isBought && 'hover:-translate-y-px hover:bg-accent motion-reduce:hover:translate-y-0',
        selected && 'bg-secondary',
        isBought && 'bg-card/55',
      )}
      onClick={() => onSelect(wish.id)}
      aria-current={selected ? 'true' : undefined}
    >
      <span className="flex min-w-0 items-baseline justify-between gap-3">
        <span className={cn('min-w-0 truncate text-sm font-bold', isBought && 'opacity-55')}>
          {wish.title}
        </span>
        <span className="flex shrink-0 items-baseline gap-1">
          <span
            className={cn(
              'whitespace-nowrap text-[13px] font-medium tabular-nums',
              selected ? 'text-card-foreground' : 'text-muted-foreground',
              isBought && 'opacity-55',
            )}
          >
            {formatMoney(saved)} / {formatMoney(wish.price)}
          </span>
          {isBought && (
            <Check className="size-3.5 shrink-0 text-card-foreground" aria-hidden="true" />
          )}
        </span>
      </span>
      <Progress
        value={percent}
        className={cn('mt-2 h-1.5', isBought && 'opacity-55')}
        aria-label={`Накоплено ${Math.round(percent)}%`}
      />
    </button>
  )
}
