/**
 * Limpia un precio escrito a mano y lo devuelve como entero en pesos.
 * Acepta "$ 14.000", "14000", "14.000,00", " 14 000 ", "ARS 14.000".
 * Vacío, cero, negativo o ilegible -> null (significa "sin precio").
 */
export function limpiarPrecio(valor: unknown): number | null {
  if (typeof valor === 'number') {
    return Number.isFinite(valor) && valor > 0 ? Math.round(valor) : null
  }
  let t = String(valor ?? '').trim()
  if (!t) return null
  if (t.includes('-')) return null
  // Decimales al final ("14.000,00" o "14000.50"): se descartan.
  t = t.replace(/[.,]\d{1,2}$/, '')
  const digitos = t.replace(/\D/g, '')
  if (!digitos) return null
  const n = parseInt(digitos, 10)
  return Number.isFinite(n) && n > 0 ? n : null
}

/** 14000 -> "$14.000" (separador de miles con punto, sin decimales). */
export function formatearPrecio(n: number): string {
  const entero = Math.round(n)
  const signo = entero < 0 ? '-' : ''
  return `${signo}$${String(Math.abs(entero)).replace(/\B(?=(\d{3})+(?!\d))/g, '.')}`
}
