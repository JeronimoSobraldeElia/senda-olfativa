import { describe, expect, it } from 'vitest'
import { calcularTotales } from '../src/lib/carrito'
import { armarMensaje, urlWhatsApp } from '../src/lib/whatsapp'

const lineas = [
  { nombre: 'Ripple', nombreFormato: 'decant 5 ml', cantidad: 1, subtotal: 14000 },
  { nombre: 'Hawas', nombreFormato: 'decant 5 ml', cantidad: 1, subtotal: 10000 },
  { nombre: 'Island', nombreFormato: 'decant 3 ml', cantidad: 1, subtotal: 9500 },
]
const totales = calcularTotales(lineas, 6000)

describe('armarMensaje', () => {
  it('respeta el formato exacto del pedido de ejemplo', () => {
    const mensaje = armarMensaje({
      lineas,
      totales,
      etiquetaEnvio: 'Envío a sucursal',
      nombre: 'Jero',
      localidad: 'City Bell, La Plata',
    })
    expect(mensaje).toBe(
      [
        'Hola, quiero hacer este pedido:',
        '- Ripple, decant 5 ml x1: $14.000',
        '- Hawas, decant 5 ml x1: $10.000',
        '- Island, decant 3 ml x1: $9.500',
        '',
        'Subtotal: $33.500',
        'Envío a sucursal: $6.000',
        'Total: $39.500',
        '',
        'Nombre: Jero',
        'Localidad: City Bell, La Plata',
      ].join('\n'),
    )
  })

  it('omite nombre y localidad si no se completaron', () => {
    const mensaje = armarMensaje({ lineas, totales, etiquetaEnvio: 'Envío a sucursal' })
    expect(mensaje.endsWith('Total: $39.500')).toBe(true)
    expect(mensaje).not.toContain('Nombre:')
    expect(mensaje).not.toContain('Localidad:')
  })

  it('incluye solo el dato que se completó', () => {
    const soloNombre = armarMensaje({
      lineas,
      totales,
      etiquetaEnvio: 'Envío a sucursal',
      nombre: '  Jero  ',
      localidad: '   ',
    })
    expect(soloNombre.endsWith('Total: $39.500\n\nNombre: Jero')).toBe(true)

    const soloLocalidad = armarMensaje({
      lineas,
      totales,
      etiquetaEnvio: 'Envío a sucursal',
      localidad: 'Rosario',
    })
    expect(soloLocalidad.endsWith('Total: $39.500\n\nLocalidad: Rosario')).toBe(true)
  })

  it('con cantidad mayor a uno muestra el subtotal del renglón', () => {
    const mensaje = armarMensaje({
      lineas: [{ nombre: 'Hawas', nombreFormato: 'frasco completo', cantidad: 2, subtotal: 90000 }],
      totales: calcularTotales([{ subtotal: 90000 }], 6000),
      etiquetaEnvio: 'Envío a sucursal',
    })
    expect(mensaje).toContain('- Hawas, frasco completo x2: $90.000')
    expect(mensaje).toContain('Total: $96.000')
  })

  it('sin costo de envío cargado dice "a coordinar"', () => {
    const mensaje = armarMensaje({
      lineas,
      totales: calcularTotales(lineas, 0),
      etiquetaEnvio: 'Envío a sucursal',
    })
    expect(mensaje).toContain('Envío a sucursal: a coordinar')
    expect(mensaje).toContain('Total: $33.500')
  })
})

describe('urlWhatsApp', () => {
  it('arma el link wa.me con el mensaje codificado', () => {
    const mensaje = armarMensaje({ lineas, totales, etiquetaEnvio: 'Envío a sucursal' })
    const url = urlWhatsApp('5491100000000', mensaje)
    expect(url.startsWith('https://wa.me/5491100000000?text=')).toBe(true)
    expect(url).toContain('Env%C3%ADo%20a%20sucursal%3A%20%246.000')
    expect(url).not.toContain('\n')
    expect(decodeURIComponent(url.split('?text=')[1])).toBe(mensaje)
  })

  it('deja solo los dígitos del número', () => {
    expect(urlWhatsApp('+54 9 11 0000-0000', 'hola')).toBe('https://wa.me/5491100000000?text=hola')
  })
})
