const currencyFormatter = new Intl.NumberFormat('ru-RU', {
  style: 'currency',
  currency: 'RUB',
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
})

const dateFormatter = new Intl.DateTimeFormat('ru-RU', {
  day: '2-digit',
  month: '2-digit',
})

/** Копейки → строка вида «12 000 ₽». */
export function formatMoney(kopecks) {
  const value = Number.isFinite(kopecks) ? kopecks : 0
  // Усекаем копейки до целых рублей
  return currencyFormatter.format(Math.floor(value / 100))
}

/** Ввод пользователя («12 000,50») → копейки (1200050) или null при ошибке. */
export function parseAmount(input) {
  if (typeof input === 'number') {
    return Number.isFinite(input) ? Math.round(input * 100) : null
  }

  const raw = String(input ?? '')
    .trim()
    .replace(/[\s\u00A0]/g, '')
    .replace(',', '.')

  if (!/^\d+(\.\d{1,2})?$/.test(raw)) return null

  const value = Number(raw)
  return Number.isFinite(value) ? Math.round(value * 100) : null
}

/** Копейки → значение для поля ввода (в рублях). */
export function formatAmountInput(kopecks) {
  const value = (Number.isFinite(kopecks) ? kopecks : 0) / 100
  if (Number.isInteger(value)) return String(value)
  // Форматируем с фиксированными копейками и разрядами
  const rubles = Math.floor(value)
  const cents = Math.round((value - rubles) * 100)
  // Разряды через Intl, NBSP → обычный пробел
  const formattedRubles = new Intl.NumberFormat('ru-RU').format(rubles)
  return `${formattedRubles.replace(/\u00A0/g, ' ')},${String(cents).padStart(2, '0')}`
}

export function sumDeposits(wish) {
  return wish.deposits.reduce((total, deposit) => total + deposit.amount, 0)
}

export function getRemaining(wish) {
  return Math.max(0, wish.price - sumDeposits(wish))
}

export function getPercent(wish) {
  if (!wish.price || wish.price <= 0) return 0
  return Math.min(100, (sumDeposits(wish) / wish.price) * 100)
}

export function formatPercent(percent) {
  const rounded = Math.round(percent * 10) / 10
  return `${Number.isInteger(rounded) ? rounded : rounded.toFixed(1)}%`
}

/** ISO-дата → «09.11». */
export function formatDate(iso) {
  const date = new Date(iso)
  return Number.isNaN(date.getTime()) ? '—' : dateFormatter.format(date)
}
