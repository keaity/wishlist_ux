/**
 * Идентификаторы для желаний, взносов, аккаунтов и солей.
 * crypto.randomUUID доступен только в безопасном контексте, поэтому есть фолбэк.
 */
export function makeId(prefix) {
  const random =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `${Math.random().toString(36).slice(2)}-${Date.now().toString(36)}`
  return `${prefix}-${random}`
}
