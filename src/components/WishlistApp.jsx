import { useMemo, useState } from 'react'
import { LogOut, Plus } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyTitle } from '@/components/ui/empty'
import { DailyAdvice } from './DailyAdvice'
import { DeleteWishDialog } from './DeleteWishDialog'
import { LogoutDialog } from './LogoutDialog'
import { WishForm } from './WishForm'
import { WishList } from './WishList'
import { WishPanel } from './WishPanel'
import { useWishlist } from '../hooks/useWishlist'
import { formatMoney } from '../lib/money'

/**
 * Экран желаний вошедшего пользователя.
 * Монтируется с key={user.id}, поэтому состояние одного аккаунта
 * не может переехать в другой при смене пользователя.
 */
export function WishlistApp({ user, onSignOut }) {
  const {
    wishes,
    stats,
    addWish,
    updateWish,
    deleteWish,
    addDeposit,
    deleteDeposit,
    markBought,
  } = useWishlist(user.id)

  const [selectedId, setSelectedId] = useState(null)
  const [form, setForm] = useState(null)
  const [wishToDelete, setWishToDelete] = useState(null)
  const [logoutOpen, setLogoutOpen] = useState(false)

  const selected = useMemo(() => {
    const byId = wishes.find((wish) => wish.id === selectedId)
    if (byId) return byId
    return wishes.find((wish) => wish.status === 'active') ?? wishes[0] ?? null
  }, [wishes, selectedId])

  const openCreateForm = () => setForm({ mode: 'create' })

  const handleCreate = (data) => {
    const id = addWish(data)
    setSelectedId(id)
    setForm(null)
  }

  const handleUpdate = (data) => {
    if (!form?.wish) return
    updateWish(form.wish.id, data)
    setForm(null)
  }

  const handleConfirmDelete = () => {
    if (!wishToDelete) return

    deleteWish(wishToDelete.id)
    if (selectedId === wishToDelete.id) setSelectedId(null)
    setWishToDelete(null)
  }

  return (
    <div className="mx-auto max-w-[1120px] px-5 pt-6 pb-12">
      <header className="mb-5 flex flex-wrap items-end justify-between gap-x-4 gap-y-3">
        <div className="min-w-0 flex-1 basis-[180px]">
          <h1 className="text-[32px] leading-[34px] font-extrabold tracking-[-0.03em]">Желания</h1>
          <p className="mt-1 text-[13px] leading-[18px] font-medium whitespace-nowrap text-foreground/65 tabular-nums">
            Всего: {formatMoney(stats.saved)} / {formatMoney(stats.price)}
          </p>
        </div>
        <div className="ml-auto flex shrink-0 items-center gap-2">
          <Button
            type="button"
            variant="outline"
            aria-label="Выйти из аккаунта"
            className="h-10 max-w-[220px] border-white/15 bg-transparent px-3 text-foreground hover:bg-white/10 hover:text-foreground"
            onClick={() => setLogoutOpen(true)}
          >
            <LogOut />
            <span className="hidden truncate text-[13px] font-medium sm:inline">{user.email}</span>
          </Button>
          <Button type="button" className="h-10 px-5" onClick={openCreateForm}>
            <Plus />
            Добавить
          </Button>
        </div>
      </header>

      <DailyAdvice />

      {wishes.length === 0 ? (
        <Empty className="mt-10 rounded-[24px] border-2 border-dashed border-white/20 bg-transparent">
          <EmptyHeader>
            <EmptyTitle className="text-xl font-extrabold tracking-[-0.02em]">
              Пока нет желаний
            </EmptyTitle>
            <EmptyDescription className="text-sm font-medium text-foreground/65">
              Добавьте первое желание — и начните откладывать.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button type="button" className="h-10 px-5" onClick={openCreateForm}>
              Добавить желание
            </Button>
          </EmptyContent>
        </Empty>
      ) : (
        <main className="grid grid-cols-1 items-start gap-4 min-[900px]:grid-cols-[minmax(0,1fr)_380px]">
          <section className="min-w-0" aria-label="Список желаний">
            <WishList wishes={wishes} selectedId={selected?.id ?? null} onSelect={setSelectedId} />
          </section>

          <section className="min-w-0" aria-label="Выбранное желание">
            {selected && (
              <WishPanel
                wish={selected}
                onDeposit={(amount) => addDeposit(selected.id, amount)}
                onDeleteDeposit={(depositId) => deleteDeposit(selected.id, depositId)}
                onMarkBought={() => markBought(selected.id)}
                onEdit={() => setForm({ mode: 'edit', wish: selected })}
                onDelete={() => setWishToDelete(selected)}
              />
            )}
          </section>
        </main>
      )}

      {form && (
        <WishForm
          initial={form.mode === 'edit' ? form.wish : null}
          onSubmit={form.mode === 'edit' ? handleUpdate : handleCreate}
          onCancel={() => setForm(null)}
        />
      )}

      {wishToDelete && (
        <DeleteWishDialog
          wish={wishToDelete}
          onCancel={() => setWishToDelete(null)}
          onConfirm={handleConfirmDelete}
        />
      )}

      {logoutOpen && (
        <LogoutDialog
          onCancel={() => setLogoutOpen(false)}
          onConfirm={() => {
            setLogoutOpen(false)
            onSignOut()
          }}
        />
      )}
    </div>
  )
}
