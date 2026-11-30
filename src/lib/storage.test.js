import { describe, it, expect, beforeEach } from 'vitest'
import { loadState, saveState, STORAGE_KEY, storageKeyFor } from './storage.js'

// --- Mock localStorage для Node.js ---
const store = {}
const mockLocalStorage = {
  getItem(key) {
    return store[key] ?? null
  },
  setItem(key, value) {
    store[key] = String(value)
  },
  removeItem(key) {
    delete store[key]
  },
  clear() {
    Object.keys(store).forEach(k => delete store[k])
  },
}

// Сохраняем оригинальный localStorage, если есть
const originalLocalStorage = global.window?.localStorage

// Подменяем localStorage
if (typeof global.window === 'undefined') {
  global.window = {}
}
global.window.localStorage = mockLocalStorage

beforeEach(() => {
  mockLocalStorage.clear()
})

describe('loadState — изоляция данных', () => {
  it('возвращает пустое состояние для нового пользователя', () => {
    const state = loadState('newuser')
    expect(state.userId).toBe('newuser')
    expect(state.wishes).toEqual([])
  })

  it('не возвращает данные другого пользователя', () => {
    const user1Id = 'user1'
    const user2Id = 'user2'

    // Сохраняем данные для user1
    saveState(user1Id, {
      version: 1,
      userId: user1Id,
      wishes: [
        { id: 'w1', title: 'iPhone', price: 100000, deposits: [] },
      ],
    })

    // Загружаем данные для user2 — должны быть пустыми
    const user2State = loadState(user2Id)
    expect(user2State.userId).toBe(user2Id)
    expect(user2State.wishes).toEqual([])
  })

  it('возвращает корректные данные для пользователя после сохранения', () => {
    const userId = 'testuser'
    const wish = { id: 'w1', title: 'MacBook', price: 200000, deposits: [] }

    saveState(userId, { version: 1, userId, wishes: [wish] })

    const state = loadState(userId)
    expect(state.userId).toBe(userId)
    expect(state.wishes).toHaveLength(1)
    expect(state.wishes[0].title).toBe('MacBook')
    expect(state.wishes[0].price).toBe(200000)
  })

  it('каждый пользователь имеет свой ключ хранилища', () => {
    const key1 = storageKeyFor('alice')
    const key2 = storageKeyFor('bob')
    expect(key1).not.toBe(key2)
    expect(key1).toContain('alice')
    expect(key2).toContain('bob')
  })

  it('не смешивает данные при последовательных сохранениях', () => {
    const user1 = 'u1'
    const user2 = 'u2'

    saveState(user1, { version: 1, userId: user1, wishes: [{ id: 'a', title: 'A', price: 100, deposits: [] }] })
    saveState(user2, { version: 1, userId: user2, wishes: [{ id: 'b', title: 'B', price: 200, deposits: [] }] })

    const state1 = loadState(user1)
    const state2 = loadState(user2)

    expect(state1.wishes).toHaveLength(1)
    expect(state1.wishes[0].title).toBe('A')
    expect(state2.wishes).toHaveLength(1)
    expect(state2.wishes[0].title).toBe('B')
  })
})

describe('saveState — безопасность', () => {
  it('не записывает данные, если userId не совпадает', () => {
    const state = { version: 1, userId: 'hacker', wishes: [] }
    saveState('legit', state)

    const key = storageKeyFor('legit')
    expect(mockLocalStorage.getItem(key)).toBeNull()
  })

  it('не записывает при пустом userId', () => {
    saveState(null, { version: 1, userId: 'test', wishes: [] })
    expect(mockLocalStorage.getItem(STORAGE_KEY)).toBeNull()
  })
})
