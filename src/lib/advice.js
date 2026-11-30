const ADVICE_URL = 'https://api.adviceslip.com/advice'
const REQUEST_TIMEOUT_MS = 8000
const MAX_ADVICE_LENGTH = 400

/**
 * Русские советы на случай, если внешний API недоступен.
 * Карточка совета дня не должна ломать офлайн-сценарий приложения.
 */
const FALLBACK_ADVICE = [
  'Откладывайте сразу после дохода — пока деньги не успели стать «свободными».',
  'Правило 24 часов: отложите желанную покупку на сутки и проверьте, осталась ли она нужной.',
  'Сначала подушка на три месяца расходов, потом крупные желания.',
  'Считайте не цену, а стоимость владения: доставка, аксессуары, подписка.',
  'Маленькие регулярные взносы надёжнее редких больших.',
  'Заведите отдельную копилку на желание — так прогресс виден и не смешивается с тратами.',
  'Перед покупкой сравните три варианта: разница в цене часто больше, чем кажется.',
  'Записывайте спонтанные траты неделю — это лучший способ найти деньги на желание.',
]

function normaliseAdvice(value) {
  if (typeof value !== 'string') return ''

  const text = value.replace(/\s+/g, ' ').trim()
  if (!text) return ''
  if (text.length <= MAX_ADVICE_LENGTH) return text

  return `${text.slice(0, MAX_ADVICE_LENGTH - 1).trimEnd()}…`
}

function getFallbackAdvice() {
  return FALLBACK_ADVICE[Math.floor(Math.random() * FALLBACK_ADVICE.length)]
}

async function requestAdvice() {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS)

  try {
    const response = await fetch(ADVICE_URL, {
      headers: { Accept: 'application/json' },
      cache: 'no-store',
      signal: controller.signal,
    })
    if (!response.ok) throw new Error(`Advice API: ${response.status}`)

    const data = await response.json()
    const text = normaliseAdvice(data?.slip?.advice)
    if (!text) throw new Error('Advice API: пустой ответ')

    return { text, source: 'api' }
  } finally {
    clearTimeout(timer)
  }
}

async function loadAdvice() {
  try {
    return await requestAdvice()
  } catch {
    return { text: getFallbackAdvice(), source: 'local' }
  }
}

let pendingRequest = null

/**
 * Совет дня без сохранения и без баллов: один запрос на монтирование.
 * Общий promise не даёт StrictMode в разработке запросить API дважды.
 */
export function fetchDailyAdvice() {
  if (!pendingRequest) {
    pendingRequest = loadAdvice().finally(() => {
      pendingRequest = null
    })
  }

  return pendingRequest
}
