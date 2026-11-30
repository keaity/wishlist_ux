import { useCallback, useEffect, useMemo, useState } from 'react'
import { loadState, saveState } from '../lib/storage'
import { makeId } from '../lib/id'
import { sumDeposits } from '../lib/money'

export function useWishlist(userId) {
  const [state, setState] = useState(() => loadState(userId))

  useEffect(() => {
    saveState(userId, state)
  }, [userId, state])

  const addWish = useCallback((data) => {
    const wish = {
      id: makeId('wish'),
      title: data.title,
      price: data.price,
      note: data.note ?? '',
      url: data.url ?? '',
      status: 'active',
      createdAt: new Date().toISOString(),
      deposits: [],
    }

    setState((prev) => ({ ...prev, wishes: [wish, ...prev.wishes] }))
    return wish.id
  }, [])

  const updateWish = useCallback((id, data) => {
    setState((prev) => ({
      ...prev,
      wishes: prev.wishes.map((wish) => (wish.id === id ? { ...wish, ...data } : wish)),
    }))
  }, [])

  const deleteWish = useCallback((id) => {
    setState((prev) => ({
      ...prev,
      wishes: prev.wishes.filter((wish) => wish.id !== id),
    }))
  }, [])

  const addDeposit = useCallback((wishId, amount) => {
    setState((prev) => {
      const wish = prev.wishes.find((item) => item.id === wishId)
      if (!wish || wish.status !== 'active') return prev

      const remaining = wish.price - sumDeposits(wish)
      if (!Number.isFinite(amount) || amount <= 0 || amount > remaining) return prev

      const deposit = {
        id: makeId('deposit'),
        amount: Math.round(amount),
        date: new Date().toISOString(),
      }

      return {
        ...prev,
        wishes: prev.wishes.map((item) =>
          item.id === wishId ? { ...item, deposits: [deposit, ...item.deposits] } : item,
        ),
      }
    })
  }, [])

  const deleteDeposit = useCallback((wishId, depositId) => {
    setState((prev) => ({
      ...prev,
      wishes: prev.wishes.map((wish) =>
        wish.id === wishId
          ? { ...wish, deposits: wish.deposits.filter((deposit) => deposit.id !== depositId) }
          : wish,
      ),
    }))
  }, [])

  const markBought = useCallback((id) => {
    setState((prev) => ({
      ...prev,
      wishes: prev.wishes.map((wish) =>
        wish.id === id ? { ...wish, status: 'bought' } : wish,
      ),
    }))
  }, [])

  const stats = useMemo(() => {
    const active = state.wishes.filter((wish) => wish.status === 'active')
    return {
      activeCount: active.length,
      saved: active.reduce((total, wish) => total + sumDeposits(wish), 0),
      price: active.reduce((total, wish) => total + wish.price, 0),
    }
  }, [state.wishes])

  return {
    wishes: state.wishes,
    stats,
    addWish,
    updateWish,
    deleteWish,
    addDeposit,
    deleteDeposit,
    markBought,
  }
}
