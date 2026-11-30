import { createSeedState } from './seed.js'

/**
 * Слой хранения. Всё знание о пользователе живёт здесь.
 *
 * Документ желаний не меняется: { version, userId, wishes }.
 * Меняется только источник userId — раньше константа, теперь сессия.
 *
 * Ключи:
 * - legacy-пользователь "local" — "wishlist.jar.v1" (данные первой версии не теряются);
 * - аккаунт — "wishlist.jar.v1.<userId>".
 */
export const STORAGE_KEY = 'wishlist.jar.v1'
export const LEGACY_STORAGE_KEY = STORAGE_KEY
export const LEGACY_USER_ID = 'local'

export function storageKeyFor(userId) {
  if (!userId) return null
  return userId === LEGACY_USER_ID ? LEGACY_STORAGE_KEY : `${LEGACY_STORAGE_KEY}.${userId}`
}

export function createEmptyState(userId) {
  return { version: 1, userId, wishes: [] }
}

function isObject(value) {
  return typeof value === 'object' && value !== null
}

function normaliseDeposit(raw, wishIndex, depositIndex) {
  if (!isObject(raw)) return null

  const amount = Number(raw.amount)
  if (!Number.isFinite(amount) || amount <= 0) return null

  return {
    id: typeof raw.id === 'string' && raw.id ? raw.id : `restored-${wishIndex}-${depositIndex}`,
    amount: Math.round(amount),
    date: typeof raw.date === 'string' ? raw.date : new Date().toISOString(),
  }
}

function normaliseWish(raw, index) {
  if (!isObject(raw)) return null

  const title = typeof raw.title === 'string' ? raw.title.trim() : ''
  const price = Number(raw.price)
  if (!title || !Number.isFinite(price) || price <= 0) return null

  const deposits = Array.isArray(raw.deposits)
    ? raw.deposits
        .map((deposit, depositIndex) => normaliseDeposit(deposit, index, depositIndex))
        .filter(Boolean)
    : []

  return {
    id: typeof raw.id === 'string' && raw.id ? raw.id : `restored-wish-${index}`,
    title,
    price: Math.round(price),
    note: typeof raw.note === 'string' ? raw.note : '',
    url: typeof raw.url === 'string' ? raw.url : '',
    status: raw.status === 'bought' ? 'bought' : 'active',
    createdAt: typeof raw.createdAt === 'string' ? raw.createdAt : new Date().toISOString(),
    deposits,
  }
}

function normaliseState(raw, userId) {
  const wishes = Array.isArray(raw?.wishes)
    ? raw.wishes.map((wish, index) => normaliseWish(wish, index)).filter(Boolean)
    : []

  return { version: 1, userId, wishes }
}

function initialiseEmpty(userId) {
  return userId === LEGACY_USER_ID ? createSeedState(userId) : createEmptyState(userId)
}

export function loadState(userId) {
  const key = storageKeyFor(userId)
  if (!key) return createEmptyState(userId)

  try {
    const stored = window.localStorage.getItem(key)
    if (!stored) return initialiseEmpty(userId)
    return normaliseState(JSON.parse(stored), userId)
  } catch {
    return initialiseEmpty(userId)
  }
}

export function saveState(userId, state) {
  const key = storageKeyFor(userId)
  if (!key || !state) return

  // Страховка: не записываем документ одного пользователя в хранилище другого.
  if (state.userId && state.userId !== userId) return

  try {
    window.localStorage.setItem(
      key,
      JSON.stringify({ ...state, version: 1, userId }),
    )
  } catch {
    // Приватный режим или переполнение хранилища: работаем без сохранения.
  }
}
