import { nombreFormato, precioComprable, type Formato, type Producto } from './productos'

/** Lo que se guarda: solo referencias. Los precios siempre salen de la planilla. */
export interface ItemCarrito {
  id: string
  formato: Formato
  cantidad: number
}

export interface LineaPedido {
  id: string
  formato: Formato
  nombre: string
  marca: string
  nombreFormato: string
  cantidad: number
  precioUnitario: number
  subtotal: number
}

export interface Totales {
  subtotal: number
  envio: number
  total: number
}

export const CANTIDAD_MAXIMA = 99

export function limitarCantidad(n: number): number {
  if (!Number.isFinite(n)) return 1
  return Math.min(CANTIDAD_MAXIMA, Math.max(1, Math.round(n)))
}

/**
 * Cruza el carrito guardado con el catálogo actual.
 * `lineas`: lo que hoy se puede pedir, con el precio vigente.
 * `noDisponibles`: ítems cuyo producto se quitó, se quedó sin stock o sin precio.
 */
export function resolverCarrito(
  items: ItemCarrito[],
  productos: Producto[],
): { lineas: LineaPedido[]; noDisponibles: ItemCarrito[] } {
  const porId = new Map(productos.map((p) => [p.id, p]))
  const lineas: LineaPedido[] = []
  const noDisponibles: ItemCarrito[] = []
  for (const item of items) {
    const producto = porId.get(item.id)
    const precio = producto ? precioComprable(producto, item.formato) : null
    if (!producto || precio === null) {
      noDisponibles.push(item)
      continue
    }
    const cantidad = limitarCantidad(item.cantidad)
    lineas.push({
      id: item.id,
      formato: item.formato,
      nombre: producto.nombre,
      marca: producto.marca,
      nombreFormato: nombreFormato(producto, item.formato),
      cantidad,
      precioUnitario: precio,
      subtotal: precio * cantidad,
    })
  }
  return { lineas, noDisponibles }
}

/** Subtotal, envío y total. Carrito vacío no paga envío. */
export function calcularTotales(
  lineas: Pick<LineaPedido, 'subtotal'>[],
  costoEnvio: number,
): Totales {
  const subtotal = lineas.reduce((suma, l) => suma + l.subtotal, 0)
  const envio = lineas.length > 0 && costoEnvio > 0 ? Math.round(costoEnvio) : 0
  return { subtotal, envio, total: subtotal + envio }
}

/** Suma un ítem; si ya estaba ese producto en ese formato, acumula la cantidad. */
export function agregarItem(items: ItemCarrito[], nuevo: ItemCarrito): ItemCarrito[] {
  const existe = items.some((i) => i.id === nuevo.id && i.formato === nuevo.formato)
  if (!existe) return [...items, { ...nuevo, cantidad: limitarCantidad(nuevo.cantidad) }]
  return items.map((i) =>
    i.id === nuevo.id && i.formato === nuevo.formato
      ? { ...i, cantidad: limitarCantidad(i.cantidad + nuevo.cantidad) }
      : i,
  )
}

export function cambiarCantidad(
  items: ItemCarrito[],
  id: string,
  formato: Formato,
  cantidad: number,
): ItemCarrito[] {
  return items.map((i) =>
    i.id === id && i.formato === formato ? { ...i, cantidad: limitarCantidad(cantidad) } : i,
  )
}

export function quitarItem(items: ItemCarrito[], id: string, formato: Formato): ItemCarrito[] {
  return items.filter((i) => !(i.id === id && i.formato === formato))
}

const FORMATOS_VALIDOS = new Set<string>(['decant_3ml', 'decant_5ml', 'decant_10ml', 'frasco'])

/** Valida lo leído de localStorage: descarta cualquier cosa con forma rara. */
export function sanearItems(crudo: unknown): ItemCarrito[] {
  if (!Array.isArray(crudo)) return []
  const items: ItemCarrito[] = []
  for (const x of crudo) {
    if (!x || typeof x !== 'object') continue
    const { id, formato, cantidad } = x as Record<string, unknown>
    if (typeof id !== 'string' || !id) continue
    if (typeof formato !== 'string' || !FORMATOS_VALIDOS.has(formato)) continue
    if (typeof cantidad !== 'number') continue
    items.push({ id, formato: formato as Formato, cantidad: limitarCantidad(cantidad) })
  }
  return items
}
