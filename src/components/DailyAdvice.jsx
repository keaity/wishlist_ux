import { useAdvice } from '../hooks/useAdvice'

const SOURCE_LABELS = {
  api: 'Advice Slip',
  local: 'Локальный совет',
}

export function DailyAdvice() {
  const { advice, loading } = useAdvice()
  const sourceLabel = advice ? SOURCE_LABELS[advice.source] : ''

  return (
    <section
      aria-label="Совет дня"
      aria-busy={loading}
      aria-live="polite"
      className="mb-4 rounded-[24px] bg-card p-5 text-card-foreground sm:p-6"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <p className="text-[11px] leading-[14px] font-bold tracking-[0.06em] text-muted-foreground uppercase">
          Совет дня
        </p>
        {sourceLabel && (
          <p className="text-[11px] leading-[14px] font-medium text-muted-foreground">
            {sourceLabel}
          </p>
        )}
      </div>

      <p className="mt-1 max-w-[80ch] text-sm leading-5 font-bold">
        {loading ? (
          <span className="font-medium text-muted-foreground">Загружаем совет…</span>
        ) : (
          advice?.text
        )}
      </p>
    </section>
  )
}
