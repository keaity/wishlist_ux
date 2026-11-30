import { useEffect, useRef, useState } from 'react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  PASSWORD_MIN_LENGTH,
  USERS_KEY,
  getRecentAccounts,
  isValidEmail,
} from '../lib/auth'
import { RecentAccounts } from './RecentAccounts'

const MODES = [
  { id: 'signin', label: 'Вход', action: 'Войти', pending: 'Входим…' },
  { id: 'signup', label: 'Регистрация', action: 'Создать аккаунт', pending: 'Создаём аккаунт…' },
]

export function AuthScreen({ onSignIn, onSignUp }) {
  const [mode, setMode] = useState('signin')
  const [accounts, setAccounts] = useState(getRecentAccounts)
  const [email, setEmail] = useState(() => accounts[0]?.email ?? '')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [pending, setPending] = useState(false)
  const passwordRef = useRef(null)

  const activeMode = MODES.find((item) => item.id === mode) ?? MODES[0]

  useEffect(() => {
    const handleStorage = (event) => {
      if (!event.key || event.key === USERS_KEY) setAccounts(getRecentAccounts())
    }

    window.addEventListener('storage', handleStorage)
    return () => window.removeEventListener('storage', handleStorage)
  }, [])

  const pickAccount = (accountEmail) => {
    if (pending) return

    setEmail(accountEmail)
    setErrors((previous) => ({ ...previous, email: undefined }))
    setFormError('')
    passwordRef.current?.focus()
  }

  const switchMode = (nextMode) => {
    if (nextMode === mode || pending) return
    setMode(nextMode)
    setPassword('')
    setErrors({})
    setFormError('')
  }

  const submit = async (event) => {
    event.preventDefault()
    if (pending) return

    const cleanEmail = email.trim()
    const nextErrors = {}

    if (!cleanEmail) nextErrors.email = 'Введите почту'
    else if (!isValidEmail(cleanEmail)) nextErrors.email = 'Похоже, в почте опечатка'

    if (!password) nextErrors.password = 'Введите пароль'
    else if (mode === 'signup' && password.length < PASSWORD_MIN_LENGTH) {
      nextErrors.password = `Пароль — не короче ${PASSWORD_MIN_LENGTH} символов`
    }

    setErrors(nextErrors)
    setFormError('')
    if (Object.keys(nextErrors).length > 0) return

    setPending(true)
    const result =
      mode === 'signin' ? await onSignIn(cleanEmail, password) : await onSignUp(cleanEmail, password)
    setPending(false)

    if (!result?.ok) {
      setErrors(result?.errors ?? {})
      setFormError(result?.message ?? '')
    }
  }

  return (
    <div className="flex min-h-svh flex-col items-center justify-center px-4 py-10 sm:px-6">
      <div className="w-full max-w-[420px]">
        <header className="text-center">
          <h1 className="text-[26px] leading-[30px] font-extrabold tracking-[-0.03em] sm:text-[32px] sm:leading-[34px]">
            Вишлист с копилкой
          </h1>
          <p className="mt-2 text-[13px] leading-[18px] font-medium text-foreground/65">
            Копите на желания и видьте, сколько осталось.
          </p>
        </header>

        <div className="mt-6 rounded-[24px] bg-card p-6 text-card-foreground">
          <div
            role="tablist"
            aria-label="Вход или регистрация"
            className="grid grid-cols-2 gap-1 rounded-[16px] bg-muted p-1"
          >
            {MODES.map((item) => {
              const selected = item.id === mode
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  className={[
                    'h-8 rounded-[12px] text-[13px] leading-[18px] font-bold transition-colors duration-150 outline-none',
                    'focus-visible:ring-2 focus-visible:ring-ring/50',
                    selected
                      ? 'bg-secondary text-secondary-foreground'
                      : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground',
                  ].join(' ')}
                  onClick={() => switchMode(item.id)}
                >
                  {item.label}
                </button>
              )
            })}
          </div>

          <form className="mt-5 grid grid-cols-1 gap-4" onSubmit={submit} noValidate>
            <div className="grid grid-cols-1 gap-1.5">
              <Label htmlFor="auth-email" className="text-xs font-semibold text-muted-foreground">
                Почта
              </Label>
              <Input
                id="auth-email"
                name="email"
                type="email"
                inputMode="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                aria-invalid={Boolean(errors.email)}
                onChange={(event) => setEmail(event.target.value)}
              />
              {errors.email && (
                <p className="text-[13px] leading-[18px] text-destructive">{errors.email}</p>
              )}

              {mode === 'signin' && (
                <RecentAccounts
                  accounts={accounts}
                  activeEmail={email}
                  disabled={pending}
                  onPick={pickAccount}
                />
              )}
            </div>

            <div className="grid grid-cols-1 gap-1.5">
              <Label htmlFor="auth-password" className="text-xs font-semibold text-muted-foreground">
                Пароль
              </Label>
              <Input
                ref={passwordRef}
                id="auth-password"
                name="password"
                type="password"
                autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
                placeholder={mode === 'signin' ? 'Ваш пароль' : 'Не короче 6 символов'}
                value={password}
                aria-invalid={Boolean(errors.password)}
                onChange={(event) => setPassword(event.target.value)}
              />
              {errors.password && (
                <p className="text-[13px] leading-[18px] text-destructive">{errors.password}</p>
              )}
            </div>

            {formError && (
              <p role="alert" className="text-[13px] leading-[18px] text-destructive">
                {formError}
              </p>
            )}

            <Button type="submit" className="h-10 w-full" disabled={pending} aria-busy={pending}>
              {pending ? activeMode.pending : activeMode.action}
            </Button>
          </form>
        </div>

        <p className="mt-4 text-center text-[11px] leading-[14px] font-medium text-foreground/50">
          Прототип: аккаунт и данные хранятся только в этом браузере.
        </p>
      </div>
    </div>
  )
}
