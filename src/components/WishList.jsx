import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { WishRow } from './WishRow'

export function WishList({ wishes, selectedId, onSelect }) {
  const active = wishes.filter((wish) => wish.status === 'active')
  const bought = wishes.filter((wish) => wish.status === 'bought')

  return (
    <div>
      <ul className="grid grid-cols-1 gap-1.5">
        {active.map((wish) => (
          <li key={wish.id}>
            <WishRow wish={wish} selected={wish.id === selectedId} onSelect={onSelect} />
          </li>
        ))}
      </ul>

      {bought.length > 0 && (
        <section>
          <div className="mt-5 mb-2 flex items-center gap-2">
            <Badge variant="secondary">Куплено · {bought.length}</Badge>
            <Separator className="flex-1" />
          </div>
          <ul className="grid grid-cols-1 gap-1.5">
            {bought.map((wish) => (
              <li key={wish.id}>
                <WishRow wish={wish} selected={wish.id === selectedId} onSelect={onSelect} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}
