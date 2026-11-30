/**
 * Демо-данные для первого запуска: 4 желания с разным прогрессом,
 * чтобы интерфейс было видно сразу.
 */
export function createSeedState(userId) {
  const now = Date.now()
  const day = 24 * 60 * 60 * 1000
  const iso = (daysAgo) => new Date(now - daysAgo * day).toISOString()

  return {
    version: 1,
    userId,
    wishes: [
      {
        id: 'seed-headphones',
        title: 'Наушники Sony WH-1000XM5',
        price: 2499000,
        note: 'Шумоподавление для работы и поездов.',
        url: 'https://www.sony.ru',
        status: 'active',
        createdAt: iso(12),
        deposits: [
          { id: 'seed-headphones-1', amount: 500000, date: iso(9) },
          { id: 'seed-headphones-2', amount: 300000, date: iso(4) },
        ],
      },
      {
        id: 'seed-chair',
        title: 'Кресло для работы',
        price: 8900000,
        note: '',
        url: '',
        status: 'active',
        createdAt: iso(8),
        deposits: [],
      },
      {
        id: 'seed-grinder',
        title: 'Кофемолка Timemore C3',
        price: 1250000,
        note: 'Ручная, для утреннего кофе.',
        url: '',
        status: 'active',
        createdAt: iso(5),
        deposits: [{ id: 'seed-grinder-1', amount: 1250000, date: iso(1) }],
      },
      {
        id: 'seed-backpack',
        title: 'Рюкзак для поездок',
        price: 890000,
        note: '',
        url: '',
        status: 'bought',
        createdAt: iso(20),
        deposits: [{ id: 'seed-backpack-1', amount: 890000, date: iso(15) }],
      },
    ],
  }
}
