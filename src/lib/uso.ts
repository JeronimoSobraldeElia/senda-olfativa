import { normalizar } from './texto'

export type Estacion = 'primavera' | 'verano' | 'otono' | 'invierno'
export type Momento = 'dia' | 'noche'
export type Genero = 'masculino' | 'femenino' | 'unisex'

export interface Etiquetas {
  estaciones: Estacion[]
  momentos: Momento[]
  generos: Genero[]
}

export const ESTACIONES: { id: Estacion; nombre: string }[] = [
  { id: 'primavera', nombre: 'Primavera' },
  { id: 'verano', nombre: 'Verano' },
  { id: 'otono', nombre: 'Otoño' },
  { id: 'invierno', nombre: 'Invierno' },
]
export const MOMENTOS: { id: Momento; nombre: string }[] = [
  { id: 'dia', nombre: 'Día' },
  { id: 'noche', nombre: 'Noche' },
]
export const GENEROS: { id: Genero; nombre: string }[] = [
  { id: 'masculino', nombre: 'Masculino' },
  { id: 'femenino', nombre: 'Femenino' },
  { id: 'unisex', nombre: 'Unisex' },
]

/**
 * Lee el texto libre de "uso" y devuelve las etiquetas para filtrar.
 * No distingue mayúsculas ni acentos. Si no detecta nada devuelve listas vacías.
 */
export function etiquetasDeUso(uso: unknown): Etiquetas {
  const t = normalizar(uso)

  let estaciones: Estacion[] = /todo el ano|todas las estaciones/.test(t)
    ? ['primavera', 'verano', 'otono', 'invierno']
    : ESTACIONES.map((e) => e.id).filter((id) => new RegExp(`\\b${id}`).test(t))
  // "Nocturno, clima frío": sin estación nombrada, el frío es otoño e invierno.
  if (estaciones.length === 0 && /\bclima frio\b/.test(t)) estaciones = ['otono', 'invierno']

  // "día" en singular: "días frescos de primavera" habla del clima, no del momento.
  const todaOcasion = /\btoda ocasion\b/.test(t)
  const momentos: Momento[] = []
  if (todaOcasion || /\bdia\b|\bdiurn/.test(t)) momentos.push('dia')
  if (todaOcasion || /\bnoches?\b|\bnocturn/.test(t)) momentos.push('noche')

  const generos: Genero[] = []
  if (/\bmasculin|\bhombres?\b|\bcaballeros?\b/.test(t)) generos.push('masculino')
  if (/\bfemenin|\bmujer(es)?\b|\bdamas?\b/.test(t)) generos.push('femenino')
  if (/\bunisex\b/.test(t)) generos.push('unisex')

  return { estaciones, momentos, generos }
}
