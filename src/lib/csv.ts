import { normalizarClave } from './texto'

/**
 * Parser CSV mínimo (RFC 4180): comillas, comillas dobles escapadas,
 * comas y saltos de línea dentro de una celda, finales de línea \n o \r\n.
 * Nunca tira error: ante texto raro devuelve lo que pudo leer.
 */
export function parsearCsv(texto: string): string[][] {
  const filas: string[][] = []
  let fila: string[] = []
  let celda = ''
  let entreComillas = false
  const t = texto.replace(/^﻿/, '')

  for (let i = 0; i < t.length; i++) {
    const c = t[i]
    if (entreComillas) {
      if (c === '"') {
        if (t[i + 1] === '"') {
          celda += '"'
          i++
        } else {
          entreComillas = false
        }
      } else {
        celda += c
      }
      continue
    }
    if (c === '"') {
      entreComillas = true
    } else if (c === ',') {
      fila.push(celda)
      celda = ''
    } else if (c === '\n' || c === '\r') {
      if (c === '\r' && t[i + 1] === '\n') i++
      fila.push(celda)
      filas.push(fila)
      fila = []
      celda = ''
    } else {
      celda += c
    }
  }
  if (celda !== '' || fila.length > 0) {
    fila.push(celda)
    filas.push(fila)
  }
  return filas
}

export type Registro = Record<string, string>

/**
 * Convierte el CSV en objetos usando la primera fila como encabezados.
 * Los encabezados se normalizan (mayúsculas, espacios y acentos no importan).
 * Las filas totalmente vacías se descartan.
 */
export function csvARegistros(texto: string): Registro[] {
  const filas = parsearCsv(texto)
  if (filas.length === 0) return []
  const encabezados = filas[0].map(normalizarClave)
  const registros: Registro[] = []
  for (const fila of filas.slice(1)) {
    if (fila.every((c) => c.trim() === '')) continue
    const registro: Registro = {}
    encabezados.forEach((clave, i) => {
      if (clave) registro[clave] = (fila[i] ?? '').trim()
    })
    registros.push(registro)
  }
  return registros
}
