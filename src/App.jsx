import { AuthScreen } from './components/AuthScreen'
import { WishlistApp } from './components/WishlistApp'
import { useAuth } from './hooks/useAuth'

/**
 * Гейт приложения: без сессии — экран входа, с сессией — желания.
 * key={user.id} гарантирует чистый монтаж состояния при смене аккаунта.
 */
export default function App() {
  const { user, signIn, signUp, signOut } = useAuth()

  if (!user) {
    return <AuthScreen onSignIn={signIn} onSignUp={signUp} />
  }

  return <WishlistApp key={user.id} user={user} onSignOut={signOut} />
}
