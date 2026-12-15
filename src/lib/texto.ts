/** Minúsculas, sin acentos, sin espacios de más. Base de toda comparación de texto. */
export function normalizar(texto: unknown): string {
  return String(texto ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim()
}

/** Clave de encabezado o de config: "Precio Frasco " -> "precio_frasco". */
export function normalizarClave(texto: unknown): string {
  return normalizar(texto)
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
}

const VALORES_SI = new Set(['si', 's', 'x', 'true', 'verdadero', '1', 'yes', 'y', 'ok'])

/** "si", "Sí", "SI", "x", "true" cuentan como sí. Todo lo demás es no. */
export function esSi(valor: unknown): boolean {
  return VALORES_SI.has(normalizar(valor))
}

/** Identificador apto para URL. */
export function slug(texto: string): string {
  return normalizar(texto)
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}
