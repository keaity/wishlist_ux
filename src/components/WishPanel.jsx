import { Check, Pencil, Trash2 } from 'lucide-react'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Separator } from '@/components/ui/separator'
import {
  formatDate,
  formatMoney,
  formatPercent,
  getPercent,
  getRemaining,
  sumDeposits,
} from '../lib/money'
import { DepositForm } from './DepositForm'

function getSafeUrl(value) {
  const url = String(value ?? '').trim()
  if (!url) return ''
  if (/^https?:\/\//i.test(url)) return url
  if (/^[\w.-]+\.[a-z]{2,}/i.test(url)) return `https://${url}`
  return ''
}

export function WishPanel({
  wish,
  onDeposit,
  onDeleteDeposit,
  onMarkBought,
  onEdit,
  onDelete,
}) {
  const saved = sumDeposits(wish)
  const remaining = getRemaining(wish)
  const percent = getPercent(wish)
  const isBought = wish.status === 'bought'
  const safeUrl = getSafeUrl(wish.url)

  const deposits = [...wish.deposits].sort(
    (first, second) => new Date(second.date) - new Date(first.date),
  )

  return (
    <Card className="gap-5 rounded-[24px] bg-card text-card-foreground min-[900px]:sticky min-[900px]:top-5">
      <CardHeader className="flex flex-row items-baseline justify-between gap-3">
        <CardTitle className="min-w-0 truncate text-xl leading-[24px] font-extrabold tracking-[-0.02em]">
          {wish.title}
        </CardTitle>
        <span className="shrink-0 whitespace-nowrap text-sm font-semibold text-muted-foreground tabular-nums">
          {formatMoney(wish.price)}
        </span>
      </CardHeader>

      <CardContent className="grid grid-cols-1 gap-4">
        <Progress key={wish.id} value={percent} aria-label={`Накоплено ${formatPercent(percent)}`} />

        <div className="flex items-baseline justify-between gap-3">
          <span className="text-[13px] leading-[18px] font-medium text-muted-foreground tabular-nums">
            {formatPercent(percent)}
          </span>
          {isBought && (
            <Badge className="bg-primary text-primary-foreground">
              <Check aria-hidden="true" />
              Куплено
            </Badge>
          )}
        </div>

        <dl className="flex gap-6">
          <div>
            <dt className="mb-1 text-[11px] leading-[14px] font-bold tracking-[0.06em] text-muted-foreground uppercase">
              Накоплено
            </dt>
            <dd className="text-base font-extrabold tabular-nums">{formatMoney(saved)}</dd>
          </div>
          <div>
            <dt className="mb-1 text-[11px] leading-[14px] font-bold tracking-[0.06em] text-muted-foreground uppercase">
              {isBought ? 'Статус' : 'Осталось'}
            </dt>
            <dd className="text-base font-extrabold tabular-nums">
              {isBought ? 'Куплено' : formatMoney(remaining)}
            </dd>
          </div>
        </dl>

        {wish.note && (
          <p className="text-[13px] leading-[18px] text-muted-foreground">{wish.note}</p>
        )}

        {safeUrl && (
          <a
            className="w-fit text-sm font-medium text-card-foreground underline decoration-1 underline-offset-4 hover:opacity-70"
            href={safeUrl}
            target="_blank"
            rel="noreferrer"
          >
            Ссылка на товар
          </a>
        )}

        <Separator />

        {isBought ? (
          <p className="text-[13px] leading-[18px] text-muted-foreground">
            Желание закрыто. Взносы и история сохранены.
          </p>
        ) : (
          <DepositForm remaining={remaining} onDeposit={onDeposit} />
        )}

        <Separator />

        <section className="grid grid-cols-1 gap-2">
          <h3 className="text-[11px] leading-[14px] font-bold tracking-[0.06em] text-muted-foreground uppercase">
            История взносов
          </h3>

          {deposits.length === 0 ? (
            <p className="text-[13px] leading-[18px] text-muted-foreground">Пока нет взносов</p>
          ) : (
            <ul className="grid max-h-[200px] grid-cols-1 gap-1 overflow-auto">
              {deposits.map((deposit) => (
                <li
                  key={deposit.id}
                  className="grid grid-cols-[52px_1fr_auto] items-center gap-2 text-[13px] leading-[18px]"
                >
                  <span className="tabular-nums text-muted-foreground">
                    {formatDate(deposit.date)}
                  </span>
                  <span className="font-bold tabular-nums">{formatMoney(deposit.amount)}</span>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="h-6 px-1.5 text-xs font-medium text-muted-foreground hover:text-destructive"
                    onClick={() => onDeleteDeposit(deposit.id)}
                  >
                    удалить
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </CardContent>

      <CardFooter className="flex flex-wrap gap-2">
        {!isBought && (
          <Button type="button" onClick={onMarkBought}>
            <Check />
            Куплено
          </Button>
        )}
        <Button type="button" variant="outline" onClick={onEdit}>
          <Pencil />
          Изменить
        </Button>
        <Button type="button" variant="destructive" onClick={onDelete}>
          <Trash2 />
          Удалить
        </Button>
      </CardFooter>
    </Card>
  )
}
