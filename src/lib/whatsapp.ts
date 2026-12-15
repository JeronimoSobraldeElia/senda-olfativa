import type { LineaPedido, Totales } from './carrito'
import { formatearPrecio } from './precios'

export interface DatosPedido {
  lineas: Pick<LineaPedido, 'nombre' | 'nombreFormato' | 'cantidad' | 'subtotal'>[]
  totales: Totales
  /** Texto de la línea de envío, ej. "Envío a sucursal". */
  etiquetaEnvio: string
  nombre?: string
  localidad?: string
}

/**
 * Arma el texto del pedido. Formato:
 *
 * Hola, quiero hacer este pedido:
 * - Ripple, decant 5 ml x1: $14.000
 *
 * Subtotal: $14.000
 * Envío a sucursal: $6.000
 * Total: $20.000
 *
 * Nombre: Jero
 * Localidad: City Bell, La Plata
 */
export function armarMensaje(pedido: DatosPedido): string {
  const { lineas, totales } = pedido
  const etiqueta = pedido.etiquetaEnvio.trim() || 'Envío'
  const renglones = [
    'Hola, quiero hacer este pedido:',
    ...lineas.map(
      (l) => `- ${l.nombre}, ${l.nombreFormato} x${l.cantidad}: ${formatearPrecio(l.subtotal)}`,
    ),
    '',
    `Subtotal: ${formatearPrecio(totales.subtotal)}`,
    `${etiqueta}: ${totales.envio > 0 ? formatearPrecio(totales.envio) : 'a coordinar'}`,
    `Total: ${formatearPrecio(totales.total)}`,
  ]
  const nombre = (pedido.nombre ?? '').trim()
  const localidad = (pedido.localidad ?? '').trim()
  if (nombre || localidad) {
    renglones.push('')
    if (nombre) renglones.push(`Nombre: ${nombre}`)
    if (localidad) renglones.push(`Localidad: ${localidad}`)
  }
  return renglones.join('\n')
}

/** Link de WhatsApp con el mensaje ya escrito. */
export function urlWhatsApp(numero: string, mensaje: string): string {
  const digitos = numero.replace(/\D/g, '')
  return `https://wa.me/${digitos}?text=${encodeURIComponent(mensaje)}`
}
