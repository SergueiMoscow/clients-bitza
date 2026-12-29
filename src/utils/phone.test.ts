import { describe, expect, it } from 'vitest'
import { formatPhone, toLocalDigits } from './phone'

describe('phone input', () => {
  it('первая цифра 9 показывается как "+7 (9", а не теряется', () => {
    expect(formatPhone(toLocalDigits('9'))).toBe('+7 (9')
  })

  it('постепенный ввод 9991234567 даёт корректную маску на каждом шаге', () => {
    const typed = '9991234567'
    const expected = [
      '+7 (9',
      '+7 (99',
      '+7 (999',
      '+7 (999) 1',
      '+7 (999) 12',
      '+7 (999) 123',
      '+7 (999) 123-4',
      '+7 (999) 123-45',
      '+7 (999) 123-45-6',
      '+7 (999) 123-45-67',
    ]
    for (let i = 1; i <= typed.length; i++) {
      expect(formatPhone(toLocalDigits(typed.slice(0, i)))).toBe(expected[i - 1])
    }
  })

  it('ввод через 8 трактуется как +7', () => {
    expect(formatPhone(toLocalDigits('89991234567'))).toBe('+7 (999) 123-45-67')
  })

  it('ввод через 7 трактуется как +7', () => {
    expect(formatPhone(toLocalDigits('79991234567'))).toBe('+7 (999) 123-45-67')
  })

  it('полная строка с форматированием и плюсом', () => {
    expect(formatPhone(toLocalDigits('+7 (999) 123-45-67'))).toBe('+7 (999) 123-45-67')
  })

  it('обрезка до 10 цифр', () => {
    expect(toLocalDigits('999123456789')).toBe('9991234567')
  })

  it('пустой ввод', () => {
    expect(formatPhone(toLocalDigits(''))).toBe('+7')
  })
})
