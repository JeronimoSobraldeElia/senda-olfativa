import { describe, expect, it } from 'vitest'
import {
  agregarItem,
  calcularTotales,
  cambiarCantidad,
  quitarItem,
  resolverCarrito,
  sanearItems,
} from '../src/lib/carrito'
import { armarConfig, parsearClavesConfig } from '../src/lib/configTienda'
import { parsearProductos } from '../src/lib/productos'

const CSV = `pagina,marca,nombre,tamano,precio_frasco,notas,uso,decant_3ml,decant_5ml,decant_10ml,frasco_disponible,decants_disponibles,revisar
1,Marca A,Ripple,,90000,"citrico, fresco",Verano dia,9000,14000,26000,si,si,
2,Marca B,Hawas,,70000,acuatico,Todo el año,6500,10000,18000,si,si,
3,Marca C,Island,,85000,tropical,Verano,9500,15000,,si,si,
4,Marca D,Turathi Blue,,80000,citrico,Verano,8000,12000,,no,no,`

const productos = parsearProductos(CSV)
const id = (nombre: string) => productos.find((p) => p.nombre === nombre)!.id

describe('calcularTotales', () => {
  it('suma subtotal y envío', () => {
    const lineas = [{ subtotal: 14000 }, { subtotal: 10000 }, { subtotal: 9500 }]
    expect(calcularTotales(lineas, 6000)).toEqual({ subtotal: 33500, envio: 6000, total: 39500 })
  })

  it('cambiar el costo de envío cambia el total', () => {
    const lineas = [{ subtotal: 33500 }]
    expect(calcularTotales(lineas, 6000).total).toBe(39500)
    expect(calcularTotales(lineas, 8500).total).toBe(42000)
    expect(calcularTotales(lineas, 0).total).toBe(33500)
  })

  it('el costo de envío sale de la hoja config, con o sin símbolos', () => {
    const lineas = [{ subtotal: 33500 }]
    const config = armarConfig(parsearClavesConfig('clave,valor\ncosto_envio,6000'))
    expect(calcularTotales(lineas, config.costoEnvio).total).toBe(39500)
    const nueva = armarConfig(parsearClavesConfig('Clave,Valor\n Costo Envío ,"$ 7.500"'))
    expect(calcularTotales(lineas, nueva.costoEnvio).total).toBe(41000)
  })

  it('carrito vacío no paga envío', () => {
    expect(calcularTotales([], 6000)).toEqual({ subtotal: 0, envio: 0, total: 0 })
  })
})

describe('resolverCarrito', () => {
  it('un pedido de tres decants da el total del ejemplo', () => {
    const { lineas, noDisponibles } = resolverCarrito(
      [
        { id: id('Ripple'), formato: 'decant_5ml', cantidad: 1 },
        { id: id('Hawas'), formato: 'decant_5ml', cantidad: 1 },
        { id: id('Island'), formato: 'decant_3ml', cantidad: 1 },
      ],
      productos,
    )
    expect(noDisponibles).toEqual([])
    expect(lineas.map((l) => l.subtotal)).toEqual([14000, 10000, 9500])
    expect(calcularTotales(lineas, 6000).total).toBe(39500)
  })

  it('multiplica precio por cantidad', () => {
    const { lineas } = resolverCarrito(
      [{ id: id('Hawas'), formato: 'frasco', cantidad: 3 }],
      productos,
    )
    expect(lineas[0]).toMatchObject({
      precioUnitario: 70000,
      subtotal: 210000,
      nombreFormato: 'frasco completo',
    })
  })

  it('deja afuera lo que ya no se puede comprar', () => {
    const { lineas, noDisponibles } = resolverCarrito(
      [
        { id: id('Turathi Blue'), formato: 'decant_3ml', cantidad: 1 },
        { id: id('Turathi Blue'), formato: 'frasco', cantidad: 1 },
        { id: id('Island'), formato: 'decant_10ml', cantidad: 1 },
        { id: 'ya-no-existe', formato: 'frasco', cantidad: 1 },
      ],
      productos,
    )
    expect(lineas).toEqual([])
    expect(noDisponibles).toHaveLength(4)
  })
})

describe('operaciones del carrito', () => {
  it('agregar dos veces lo mismo acumula la cantidad', () => {
    let items = agregarItem([], { id: 'a', formato: 'decant_5ml', cantidad: 1 })
    items = agregarItem(items, { id: 'a', formato: 'decant_5ml', cantidad: 2 })
    items = agregarItem(items, { id: 'a', formato: 'frasco', cantidad: 1 })
    expect(items).toEqual([
      { id: 'a', formato: 'decant_5ml', cantidad: 3 },
      { id: 'a', formato: 'frasco', cantidad: 1 },
    ])
  })

  it('cambia cantidades con mínimo 1 y quita ítems', () => {
    const items = [{ id: 'a', formato: 'frasco' as const, cantidad: 2 }]
    expect(cambiarCantidad(items, 'a', 'frasco', 0)[0].cantidad).toBe(1)
    expect(cambiarCantidad(items, 'a', 'frasco', 5)[0].cantidad).toBe(5)
    expect(quitarItem(items, 'a', 'frasco')).toEqual([])
  })

  it('descarta datos guardados con forma rara', () => {
    expect(sanearItems('basura')).toEqual([])
    expect(sanearItems(null)).toEqual([])
    expect(
      sanearItems([
        { id: 'a', formato: 'frasco', cantidad: 2 },
        { id: 'b', formato: 'barril', cantidad: 1 },
        { id: '', formato: 'frasco', cantidad: 1 },
        { id: 'c', formato: 'frasco', cantidad: 'dos' },
        null,
      ]),
    ).toEqual([{ id: 'a', formato: 'frasco', cantidad: 2 }])
  })
})
