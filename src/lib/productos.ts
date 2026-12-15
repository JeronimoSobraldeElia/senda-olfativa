import { csvARegistros, type Registro } from './csv'
import { urlDeImagen } from './imagen'
import { limpiarPrecio } from './precios'
import { esSi, normalizar, slug } from './texto'
import { etiquetasDeUso, type Etiquetas } from './uso'

export type Formato = 'decant_3ml' | 'decant_5ml' | 'decant_10ml' | 'frasco'

export const FORMATOS_DECANT: Formato[] = ['decant_3ml', 'decant_5ml', 'decant_10ml']

/** Nombre del formato tal como va en la pantalla y en el mensaje de WhatsApp. */
export const NOMBRE_FORMATO: Record<Formato, string> = {
  decant_3ml: 'decant 3 ml',
  decant_5ml: 'decant 5 ml',
  decant_10ml: 'decant 10 ml',
  frasco: 'frasco completo',
}

export interface Producto {
  id: string
  marca: string
  nombre: string
  /** Tamaño del frasco si no es el estándar. Vacío = 100 ml aprox. */
  tamano: string
  notas: string[]
  uso: string
  precioFrasco: number | null
  decants: { formato: Formato; precio: number }[]
  frascoDisponible: boolean
  decantsDisponibles: boolean
  imagen: string
  destacado: boolean
  etiquetas: Etiquetas
  /** Texto normalizado para el buscador (nombre, marca y notas). */
  busqueda: string
}

/** Convierte una fila de la planilla en un producto. Sin nombre -> null (se omite). */
export function registroAProducto(r: Registro): Omit<Producto, 'id'> | null {
  const nombre = (r.nombre ?? '').trim()
  if (!nombre) return null
  const marca = (r.marca ?? '').trim()
  const notas = (r.notas ?? '')
    .split(/[,;]/)
    .map((n) => n.trim())
    .filter(Boolean)
  const decants = FORMATOS_DECANT.flatMap((formato) => {
    const precio = limpiarPrecio(r[formato])
    return precio === null ? [] : [{ formato, precio }]
  })
  const uso = (r.uso ?? '').trim()
  return {
    marca,
    nombre,
    tamano: (r.tamano ?? '').trim(),
    notas,
    uso,
    precioFrasco: limpiarPrecio(r.precio_frasco),
    decants,
    frascoDisponible: esSi(r.frasco_disponible),
    decantsDisponibles: esSi(r.decants_disponibles),
    imagen: urlDeImagen(r.imagen, import.meta.env?.BASE_URL ?? ''),
    destacado: esSi(r.destacado),
    etiquetas: etiquetasDeUso(uso),
    busqueda: normalizar(`${nombre} ${marca} ${notas.join(' ')}`),
  }
}

/**
 * Lee el CSV de la hoja "productos". Una fila rota o sin nombre se omite
 * y el resto carga normal. Nunca tira error.
 */
export function parsearProductos(csv: string): Producto[] {
  const productos: Producto[] = []
  const usados = new Map<string, number>()
  let registros: Registro[] = []
  try {
    registros = csvARegistros(csv)
  } catch {
    return []
  }
  for (const registro of registros) {
    try {
      const p = registroAProducto(registro)
      if (!p) continue
      const base = slug(`${p.marca} ${p.nombre} ${p.tamano}`) || 'producto'
      const veces = (usados.get(base) ?? 0) + 1
      usados.set(base, veces)
      productos.push({ ...p, id: veces === 1 ? base : `${base}-${veces}` })
    } catch {
      // Fila ilegible: se omite.
    }
  }
  return productos
}

/** ¿Tiene al menos un decant con precio? (haya o no stock) */
export function ofreceDecants(p: Producto): boolean {
  return p.decants.length > 0
}

/** ¿Se puede sumar algún decant al carrito? */
export function decantsComprables(p: Producto): boolean {
  return p.decantsDisponibles && p.decants.length > 0
}

/** ¿Se puede sumar el frasco al carrito? Necesita stock y precio. */
export function frascoComprable(p: Producto): boolean {
  return p.frascoDisponible && p.precioFrasco !== null
}

/** ¿Se puede sumar algo de este producto al carrito? */
export function esComprable(p: Producto): boolean {
  return frascoComprable(p) || decantsComprables(p)
}

/** Sin stock de nada: ni frasco ni decants. Se muestra atenuado y al final. */
export function sinStock(p: Producto): boolean {
  return !p.frascoDisponible && !decantsComprables(p)
}

/** Precio de un formato si hoy se puede comprar; si no, null. */
export function precioComprable(p: Producto, formato: Formato): number | null {
  if (formato === 'frasco') return frascoComprable(p) ? p.precioFrasco : null
  if (!p.decantsDisponibles) return null
  return p.decants.find((d) => d.formato === formato)?.precio ?? null
}

/** El decant más barato ("decants desde $X"). */
export function decantDesde(p: Producto): number | null {
  return p.decants.length ? Math.min(...p.decants.map((d) => d.precio)) : null
}

/** Menor precio que hoy se puede comprar. Sirve para ordenar por precio. */
export function precioMinimo(p: Producto): number | null {
  const precios: number[] = []
  if (decantsComprables(p)) precios.push(...p.decants.map((d) => d.precio))
  if (frascoComprable(p)) precios.push(p.precioFrasco as number)
  return precios.length ? Math.min(...precios) : null
}

/** Nombre del formato; el frasco incluye el tamaño si no es el estándar. */
export function nombreFormato(p: Producto, formato: Formato): string {
  if (formato === 'frasco' && p.tamano) return `frasco ${p.tamano}`
  return NOMBRE_FORMATO[formato]
}
