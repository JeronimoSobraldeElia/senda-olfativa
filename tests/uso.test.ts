import { describe, expect, it } from 'vitest'
import { etiquetasDeUso } from '../src/lib/uso'

describe('etiquetasDeUso', () => {
  it('detecta estaciones sin importar mayúsculas ni acentos', () => {
    expect(etiquetasDeUso('OTOÑO e Invierno').estaciones).toEqual(['otono', 'invierno'])
    expect(etiquetasDeUso('otono, primavera').estaciones).toEqual(['primavera', 'otono'])
    expect(etiquetasDeUso('Ideal para el verano').estaciones).toEqual(['verano'])
  })

  it('"todo el año" marca las cuatro estaciones', () => {
    const esperado = ['primavera', 'verano', 'otono', 'invierno']
    expect(etiquetasDeUso('Todo el año').estaciones).toEqual(esperado)
    expect(etiquetasDeUso('TODO EL ANO, noche').estaciones).toEqual(esperado)
  })

  it('detecta el momento: día/diurno y noche/nocturno', () => {
    expect(etiquetasDeUso('Uso diurno').momentos).toEqual(['dia'])
    expect(etiquetasDeUso('Para el día').momentos).toEqual(['dia'])
    expect(etiquetasDeUso('Nocturno').momentos).toEqual(['noche'])
    expect(etiquetasDeUso('Salidas de NOCHE').momentos).toEqual(['noche'])
  })

  it('"día y noche" marca ambos momentos', () => {
    expect(etiquetasDeUso('Día y noche').momentos).toEqual(['dia', 'noche'])
  })

  it('no confunde "mediodía" ni "días frescos" con el momento del día', () => {
    expect(etiquetasDeUso('radiante').momentos).toEqual([])
    expect(etiquetasDeUso('mediodia').momentos).toEqual([])
    expect(etiquetasDeUso('Otoño, invierno y días frescos de primavera. Femenino')).toEqual({
      estaciones: ['primavera', 'otono', 'invierno'],
      momentos: [],
      generos: ['femenino'],
    })
  })

  it('lee los textos reales del catálogo', () => {
    expect(etiquetasDeUso('Primavera, verano y otoño. Día y noche. Masculino')).toEqual({
      estaciones: ['primavera', 'verano', 'otono'],
      momentos: ['dia', 'noche'],
      generos: ['masculino'],
    })
    expect(etiquetasDeUso('Todo el año. Toda ocasión. Unisex')).toEqual({
      estaciones: ['primavera', 'verano', 'otono', 'invierno'],
      momentos: ['dia', 'noche'],
      generos: ['unisex'],
    })
    expect(etiquetasDeUso('Nocturno, clima frío. Unisex')).toEqual({
      estaciones: ['otono', 'invierno'],
      momentos: ['noche'],
      generos: ['unisex'],
    })
    expect(etiquetasDeUso('Otoño e invierno. Principalmente nocturno').generos).toEqual([])
  })

  it('detecta el género', () => {
    expect(etiquetasDeUso('Masculino').generos).toEqual(['masculino'])
    expect(etiquetasDeUso('perfume femenino').generos).toEqual(['femenino'])
    expect(etiquetasDeUso('UNISEX').generos).toEqual(['unisex'])
    expect(etiquetasDeUso('Masculina y femenina').generos).toEqual(['masculino', 'femenino'])
  })

  it('combina todo en un texto libre', () => {
    expect(etiquetasDeUso('Otoño/invierno · noche · masculino')).toEqual({
      estaciones: ['otono', 'invierno'],
      momentos: ['noche'],
      generos: ['masculino'],
    })
  })

  it('si no detecta nada devuelve listas vacías, sin romper', () => {
    const vacio = { estaciones: [], momentos: [], generos: [] }
    expect(etiquetasDeUso('')).toEqual(vacio)
    expect(etiquetasDeUso(undefined)).toEqual(vacio)
    expect(etiquetasDeUso('Oficina, eventos')).toEqual(vacio)
  })
})
