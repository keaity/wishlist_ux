import { useCallback, useEffect, useState } from 'react'
import {
  SESSION_KEY,
  readSessionUser,
  signIn as authSignIn,
  signOut as authSignOut,
  signUp as authSignUp,
} from '../lib/auth'

/**
 * Сессия прототипа: вошедший пользователь и три действия.
 * Событие storage синхронизирует выход/вход между вкладками.
 */
export function useAuth() {
  const [user, setUser] = useState(readSessionUser)

  useEffect(() => {
    const handleStorage = (event) => {
      if (!event.key || event.key === SESSION_KEY) setUser(readSessionUser())
    }

    window.addEventListener('storage', handleStorage)
    return () => window.removeEventListener('storage', handleStorage)
  }, [])

  const signIn = useCallback(async (email, password) => {
    const result = await authSignIn(email, password)
    if (result.ok) setUser(result.user)
    return result
  }, [])

  const signUp = useCallback(async (email, password) => {
    const result = await authSignUp(email, password)
    if (result.ok) setUser(result.user)
    return result
  }, [])

  const signOut = useCallback(() => {
    authSignOut()
    setUser(null)
  }, [])

  return { user, signIn, signUp, signOut }
}
