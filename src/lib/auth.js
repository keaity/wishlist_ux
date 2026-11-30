import { makeId } from './id.js'

/**
 * Прототип авторизации: аккаунты и сессия живут в localStorage этого браузера.
 * Это не настоящая аутентификация — данные доступны через DevTools.
 * Слой хранения желаний о пользователе не знает и получает только userId.
 */
export const USERS_KEY = 'wishlist.jar.users.v1'
export const SESSION_KEY = 'wishlist.jar.session.v1'

export const PASSWORD_MIN_LENGTH = 6

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export function isValidEmail(value) {
  return EMAIL_PATTERN.test(String(value).trim())
}

function isObject(value) {
  return typeof value === 'object' && value !== null
}

function normaliseEmail(value) {
  return String(value).trim().toLowerCase()
}

function emptyRegistry() {
  return { version: 1, lastEmail: '', users: [] }
}

function toPublicUser(user) {
  return { id: user.id, email: user.email, createdAt: user.createdAt }
}

function normaliseUser(raw) {
  if (!isObject(raw)) return null

  const id = typeof raw.id === 'string' ? raw.id : ''
  const email = typeof raw.email === 'string' ? raw.email : ''
  const salt = typeof raw.salt === 'string' ? raw.salt : ''
  const passwordHash = typeof raw.passwordHash === 'string' ? raw.passwordHash : ''
  if (!id || !email || !salt || !passwordHash) return null

  return {
    id,
    email,
    salt,
    passwordHash,
    createdAt: typeof raw.createdAt === 'string' ? raw.createdAt : new Date().toISOString(),
  }
}

function readRegistry() {
  try {
    const raw = JSON.parse(window.localStorage.getItem(USERS_KEY) ?? 'null')
    const users = Array.isArray(raw?.users) ? raw.users.map(normaliseUser).filter(Boolean) : []
    return {
      version: 1,
      lastEmail: typeof raw?.lastEmail === 'string' ? raw.lastEmail : '',
      users,
    }
  } catch {
    return emptyRegistry()
  }
}

function writeRegistry(registry) {
  try {
    window.localStorage.setItem(USERS_KEY, JSON.stringify(registry))
  } catch {
    // Приватный режим или переполнение хранилища: работаем без сохранения.
  }
}

function writeSession(userId) {
  try {
    window.localStorage.setItem(
      SESSION_KEY,
      JSON.stringify({ version: 1, userId, createdAt: new Date().toISOString() }),
    )
  } catch {
    // Сессия не сохранится — после перезагрузки придётся войти снова.
  }
}

function fnv1a(value, seed) {
  let hash = seed >>> 0
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index)
    hash = Math.imul(hash, 0x01000193) >>> 0
  }
  return hash.toString(16).padStart(8, '0')
}

function fallbackHash(value) {
  return `fnv-${fnv1a(value, 0x811c9dc5)}${fnv1a(`${value}|salt`, 0x9e3779b9)}`
}

async function digestPassword(password, salt) {
  const value = `${salt}:${password}`

  try {
    const subtle = globalThis.crypto?.subtle
    if (subtle?.digest) {
      const bytes = new TextEncoder().encode(value)
      const buffer = await subtle.digest('SHA-256', bytes)
      return Array.from(new Uint8Array(buffer), (byte) => byte.toString(16).padStart(2, '0')).join('')
    }
  } catch {
    // Небезопасный контекст или отсутствие WebCrypto — используем учебный хеш.
  }

  return fallbackHash(value)
}

export function getLastEmail() {
  return readRegistry().lastEmail
}

function timestamp(value) {
  const time = new Date(value).getTime()
  return Number.isNaN(time) ? 0 : time
}

/**
 * Все зарегистрированные аккаунты этого браузера для блока «Недавние аккаунты».
 * Наружу отдаём только публичные поля: соль и хеш пароля остаются в auth.js.
 * Порядок: почта последнего входа, затем более новые регистрации.
 */
export function getRecentAccounts() {
  const registry = readRegistry()
  const lastEmail = normaliseEmail(registry.lastEmail)
  const seen = new Set()

  return registry.users
    .map(toPublicUser)
    .filter((user) => {
      const key = normaliseEmail(user.email)
      if (seen.has(key)) return false
      seen.add(key)
      return true
    })
    .sort((first, second) => {
      const firstIsLast = normaliseEmail(first.email) === lastEmail
      const secondIsLast = normaliseEmail(second.email) === lastEmail
      if (firstIsLast !== secondIsLast) return firstIsLast ? -1 : 1
      return timestamp(second.createdAt) - timestamp(first.createdAt)
    })
}

export function readSessionUser() {
  try {
    const raw = JSON.parse(window.localStorage.getItem(SESSION_KEY) ?? 'null')
    const userId = typeof raw?.userId === 'string' ? raw.userId : ''
    if (!userId) return null

    const user = readRegistry().users.find((item) => item.id === userId)
    if (!user) {
      window.localStorage.removeItem(SESSION_KEY)
      return null
    }

    return toPublicUser(user)
  } catch {
    return null
  }
}

export async function signUp(email, password) {
  const cleanEmail = normaliseEmail(email)
  const errors = {}

  if (!cleanEmail) errors.email = 'Введите почту'
  else if (!isValidEmail(cleanEmail)) errors.email = 'Похоже, в почте опечатка'

  if (!password) errors.password = 'Введите пароль'
  else if (password.length < PASSWORD_MIN_LENGTH) {
    errors.password = `Пароль — не короче ${PASSWORD_MIN_LENGTH} символов`
  }

  const registry = readRegistry()
  if (!errors.email && registry.users.some((user) => user.email === cleanEmail)) {
    errors.email = 'Такая почта уже зарегистрирована'
  }
  if (Object.keys(errors).length > 0) return { ok: false, errors }

  const salt = makeId('salt')
  const passwordHash = await digestPassword(password, salt)
  const user = {
    id: makeId('user'),
    email: cleanEmail,
    salt,
    passwordHash,
    createdAt: new Date().toISOString(),
  }

  writeRegistry({ version: 1, lastEmail: cleanEmail, users: [...registry.users, user] })
  writeSession(user.id)

  return { ok: true, user: toPublicUser(user) }
}

export async function signIn(email, password) {
  const cleanEmail = normaliseEmail(email)
  const errors = {}

  if (!cleanEmail) errors.email = 'Введите почту'
  if (!password) errors.password = 'Введите пароль'
  if (Object.keys(errors).length > 0) return { ok: false, errors }

  const registry = readRegistry()
  const user = registry.users.find((item) => item.email === cleanEmail)
  const passwordHash = user ? await digestPassword(password, user.salt) : null

  if (!user || passwordHash !== user.passwordHash) {
    return { ok: false, message: 'Неверная почта или пароль' }
  }

  writeRegistry({ ...registry, lastEmail: user.email })
  writeSession(user.id)

  return { ok: true, user: toPublicUser(user) }
}

export function signOut() {
  try {
    window.localStorage.removeItem(SESSION_KEY)
  } catch {
    // Если хранилище недоступно, сессии и так нет.
  }
}
