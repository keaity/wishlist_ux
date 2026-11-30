import { useState } from 'react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { formatMoney, parseAmount } from '../lib/money'

const QUICK_AMOUNTS = [50000, 100000]

export function DepositForm({ remaining, onDeposit }) {
  const [value, setValue] = useState('')
  const [error, setError] = useState('')

  const submit = (event) => {
    event.preventDefault()

    const amount = parseAmount(value)
    if (amount === null || amount <= 0) {
      setError('Введите сумму больше нуля')
      return
    }
    if (amount > remaining) {
      setError(`Больше остатка: ${formatMoney(remaining)}`)
      return
    }

    onDeposit(amount)
    setValue('')
    setError('')
  }

  const quickAdd = (amount) => {
    if (amount <= 0 || amount > remaining) {
      setError(`Больше остатка: ${formatMoney(remaining)}`)
      return
    }

    onDeposit(amount)
    setError('')
  }

  return (
    <section className="grid grid-cols-1 gap-3">
      <h3 className="text-[11px] leading-[14px] font-bold tracking-[0.06em] text-muted-foreground uppercase">
        Внести
      </h3>

      <form className="flex items-end gap-2" onSubmit={submit} noValidate>
        <div className="grid flex-1 grid-cols-1 gap-1.5">
          <Label htmlFor="deposit-amount" className="text-xs font-semibold text-muted-foreground">
            Сумма, ₽
          </Label>
          <Input
            id="deposit-amount"
            inputMode="decimal"
            placeholder="1 000"
            value={value}
            aria-invalid={Boolean(error)}
            onChange={(event) => {
              setValue(event.target.value)
              setError('')
            }}
          />
        </div>
        <Button type="submit" disabled={remaining <= 0}>
          Внести
        </Button>
      </form>

      <div className="flex flex-wrap gap-2">
        {QUICK_AMOUNTS.map((amount) => (
          <Button
            key={amount}
            type="button"
            variant="outline"
            size="sm"
            className="rounded-[12px]"
            onClick={() => quickAdd(amount)}
            disabled={amount > remaining}
          >
            +{formatMoney(amount)}
          </Button>
        ))}
        <Button
          type="button"
          variant="secondary"
          size="sm"
          className="rounded-[12px]"
          onClick={() => quickAdd(remaining)}
          disabled={remaining <= 0}
        >
          Остаток
        </Button>
      </div>

      {error && (
        <p className="text-[13px] leading-[18px] text-destructive" role="alert">
          {error}
        </p>
      )}
    </section>
  )
}
