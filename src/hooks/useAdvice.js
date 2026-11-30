import { useEffect, useState } from 'react'

import { fetchDailyAdvice } from '../lib/advice'

/**
 * Загружает совет дня один раз при монтировании.
 * API-ошибка не пробрасывается: lib/advice возвращает локальный fallback.
 */
export function useAdvice() {
  const [advice, setAdvice] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true

    fetchDailyAdvice()
      .then((next) => {
        if (active) setAdvice(next)
      })
      .catch(() => {
        if (active) setAdvice({ text: 'Не удалось получить совет. Попробуйте позже.', source: 'error' })
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  return { advice, loading }
}
