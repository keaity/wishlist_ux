import { useState } from 'react'

import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { formatAmountInput, parseAmount } from '../lib/money'

export function WishForm({ initial, onSubmit, onCancel }) {
  const [title, setTitle] = useState(initial?.title ?? '')
  const [price, setPrice] = useState(initial ? formatAmountInput(initial.price) : '')
  const [note, setNote] = useState(initial?.note ?? '')
  const [url, setUrl] = useState(initial?.url ?? '')
  const [errors, setErrors] = useState({})

  const submit = (event) => {
    event.preventDefault()

    const nextErrors = {}
    const cleanTitle = title.trim()
    const amount = parseAmount(price)

    if (!cleanTitle) nextErrors.title = 'Введите название'
    if (amount === null || amount <= 0) nextErrors.price = 'Цена должна быть больше нуля'

    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    onSubmit({
      title: cleanTitle,
      price: amount,
      note: note.trim(),
      url: url.trim(),
    })
  }

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onCancel()
      }}
    >
      <DialogContent className="sm:max-w-[440px]">
        <DialogHeader>
          <DialogTitle>{initial ? 'Изменить желание' : 'Новое желание'}</DialogTitle>
        </DialogHeader>

        <form className="grid grid-cols-1 gap-4" onSubmit={submit} noValidate>
          <div className="grid grid-cols-1 gap-1.5">
            <Label htmlFor="wish-title" className="text-xs font-semibold text-muted-foreground">
              Название *
            </Label>
            <Input
              id="wish-title"
              value={title}
              autoFocus
              aria-invalid={Boolean(errors.title)}
              onChange={(event) => setTitle(event.target.value)}
            />
            {errors.title && (
              <p className="text-[13px] leading-[18px] text-destructive">{errors.title}</p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-1.5">
            <Label htmlFor="wish-price" className="text-xs font-semibold text-muted-foreground">
              Цена, ₽ *
            </Label>
            <Input
              id="wish-price"
              inputMode="decimal"
              placeholder="12 000"
              value={price}
              aria-invalid={Boolean(errors.price)}
              onChange={(event) => setPrice(event.target.value)}
            />
            {errors.price && (
              <p className="text-[13px] leading-[18px] text-destructive">{errors.price}</p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-1.5">
            <Label htmlFor="wish-note" className="text-xs font-semibold text-muted-foreground">
              Заметка
            </Label>
            <Textarea
              id="wish-note"
              rows={3}
              value={note}
              onChange={(event) => setNote(event.target.value)}
            />
          </div>

          <div className="grid grid-cols-1 gap-1.5">
            <Label htmlFor="wish-url" className="text-xs font-semibold text-muted-foreground">
              Ссылка
            </Label>
            <Input
              id="wish-url"
              placeholder="https://"
              value={url}
              onChange={(event) => setUrl(event.target.value)}
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onCancel}>
              Отмена
            </Button>
            <Button type="submit">Сохранить</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
