import { Button } from '@/components/ui/button'

/**
 * Плашки зарегистрированных почт на экране входа.
 * Клик только подставляет почту — пароль и отправку формы не трогает.
 */
export function RecentAccounts({ accounts, activeEmail, disabled = false, onPick }) {
  if (accounts.length === 0) return null

  const active = String(activeEmail ?? '').trim().toLowerCase()

  return (
    <div className="grid grid-cols-1 gap-2">
      <p className="text-[11px] leading-[14px] font-bold tracking-[0.06em] text-muted-foreground uppercase">
        Недавние аккаунты
      </p>

      <div
        role="group"
        aria-label="Недавние аккаунты"
        className="flex flex-wrap gap-2"
      >
        {accounts.map((account) => {
          const selected = account.email.trim().toLowerCase() === active

          return (
            <Button
              key={account.id}
              type="button"
              variant="outline"
              size="sm"
              className={[
                'h-8 max-w-full min-w-0 shrink justify-start rounded-[12px] px-3 text-[13px]',
                selected
                  ? 'border-transparent bg-secondary text-secondary-foreground hover:bg-secondary/80 hover:text-secondary-foreground'
                  : '',
              ].join(' ')}
              title={account.email}
              aria-label={`Подставить почту ${account.email}`}
              aria-current={selected ? 'true' : undefined}
              disabled={disabled}
              onClick={() => onPick(account.email)}
            >
              <span className="truncate">{account.email}</span>
            </Button>
          )
        })}
      </div>
    </div>
  )
}
