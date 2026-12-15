import { describe, expect, it } from 'vitest'
import { formatearPrecio, limpiarPrecio } from '../src/lib/precios'

describe('limpiarPrecio', () => {
  it('acepta enteros simples', () => {
    expect(limpiarPrecio('14000')).toBe(14000)
    expect(limpiarPrecio(14000)).toBe(14000)
  })

  it('limpia "$", puntos y espacios', () => {
    expect(limpiarPrecio('$14.000')).toBe(14000)
    expect(limpiarPrecio('$ 14.000')).toBe(14000)
    expect(limpiarPrecio(' 14 000 ')).toBe(14000)
    expect(limpiarPrecio('ARS 1.250.000')).toBe(1250000)
    expect(limpiarPrecio('14,000')).toBe(14000)
  })

  it('descarta los decimales', () => {
    expect(limpiarPrecio('14.000,00')).toBe(14000)
    expect(limpiarPrecio('14000.50')).toBe(14000)
    expect(limpiarPrecio('$9.500,5')).toBe(9500)
  })

  it('vacío, texto, cero o negativo es "sin precio"', () => {
    expect(limpiarPrecio('')).toBeNull()
    expect(limpiarPrecio('   ')).toBeNull()
    expect(limpiarPrecio(undefined)).toBeNull()
    expect(limpiarPrecio(null)).toBeNull()
    expect(limpiarPrecio('consultar')).toBeNull()
    expect(limpiarPrecio('0')).toBeNull()
    expect(limpiarPrecio('-500')).toBeNull()
    expect(limpiarPrecio(NaN)).toBeNull()
  })
})

describe('formatearPrecio', () => {
  it('usa punto como separador de miles y no pone decimales', () => {
    expect(formatearPrecio(0)).toBe('$0')
    expect(formatearPrecio(950)).toBe('$950')
    expect(formatearPrecio(6000)).toBe('$6.000')
    expect(formatearPrecio(39500)).toBe('$39.500')
    expect(formatearPrecio(1250000)).toBe('$1.250.000')
  })
})
