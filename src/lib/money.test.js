import { describe, it, expect } from 'vitest'
import { formatMoney, parseAmount, formatAmountInput } from './money.js'

describe('formatMoney', () => {
  it('форматирует круглую сумму без копейков', () => {
    expect(formatMoney(1200000)).toBe('12\u00A0000\u00A0₽')
  })

  it('форматирует сумму с копейками (округляет до рублей)', () => {
    expect(formatMoney(1200050)).toBe('12\u00A0000\u00A0₽')
  })

  it('форматирует маленькую сумму', () => {
    expect(formatMoney(100)).toBe('1\u00A0₽')
  })

  it('обрабатывает ноль', () => {
    expect(formatMoney(0)).toBe('0\u00A0₽')
  })

  it('обрабатывает нечисловое значение как ноль', () => {
    expect(formatMoney(NaN)).toBe('0\u00A0₽')
    expect(formatMoney(undefined)).toBe('0\u00A0₽')
  })
})

describe('parseAmount', () => {
  it('парсит целое число в рублях', () => {
    expect(parseAmount('12000')).toBe(1200000)
  })

  it('парсит число с запятой (копейки)', () => {
    expect(parseAmount('12 000,50')).toBe(1200050)
  })

  it('парсит число с точкой (копейки)', () => {
    expect(parseAmount('12000.50')).toBe(1200050)
  })

  it('игнорирует пробелы в числе', () => {
    expect(parseAmount('1 000 000')).toBe(100000000)
  })

  it('возвращает null при невалидном вводе', () => {
    expect(parseAmount('abc')).toBeNull()
    expect(parseAmount('')).toBeNull()
    expect(parseAmount('12.345')).toBeNull()
  })

  it('парсит число как есть', () => {
    expect(parseAmount(12000)).toBe(1200000)
  })
})

describe('formatAmountInput', () => {
  it('форматирует круглую сумму', () => {
    expect(formatAmountInput(1200000)).toBe('12000')
  })

  it('форматирует сумму с копейками', () => {
    expect(formatAmountInput(1200050)).toBe('12 000,50')
  })

  it('обрабатывает ноль', () => {
    expect(formatAmountInput(0)).toBe('0')
  })
})
