import { describe, expect, it } from 'vitest'
import { armarConfig, parsearClavesConfig } from '../src/lib/configTienda'
import { parsearCsv } from '../src/lib/csv'
import { leerEstetica } from '../src/lib/estetica'
import { FILTROS_INICIALES, filtrarYOrdenar } from '../src/lib/filtros'
import { urlDeImagen } from '../src/lib/imagen'
import {
  decantDesde,
  esComprable,
  frascoComprable,
  parsearProductos,
  precioComprable,
  sinStock,
} from '../src/lib/productos'
import { esSi } from '../src/lib/texto'

const ENCABEZADO =
  'pagina,marca,nombre,tamano,precio_frasco,notas,uso,decant_3ml,decant_5ml,decant_10ml,frasco_disponible,decants_disponibles,revisar,imagen,destacado'

const CSV = `${ENCABEZADO}
1,Marca A,Ripple,,90000,"cítrico, fresco",Verano día unisex,9000,14000,26000,si,si,,,
2,Marca B,Hawas,,$ 70.000,"acuático, ámbar",Todo el año masculino,6500,10000,18000,Sí,X,,,si
3,,Island,55 ml,,tropical,Verano,9500,,,si,si,revisar,,
4,Marca D,Turathi Blue,,80000,cítrico,Verano,8000,12000,,no,no,,,
5,Marca E,,,50000,dulce,Invierno,5000,,,si,si,,,
6,Marca F,Ámbar Real,,60000,"ámbar, vainilla",Invierno noche femenino,,,,si,no,,,`

describe('parsearCsv', () => {
  it('respeta comas y saltos de línea entre comillas', () => {
    expect(parsearCsv('a,b\r\n"uno, dos","con ""comillas"""\n"linea\npartida",x')).toEqual([
      ['a', 'b'],
      ['uno, dos', 'con "comillas"'],
      ['linea\npartida', 'x'],
    ])
  })
})

describe('esSi', () => {
  it('acepta las variantes de sí', () => {
    for (const v of ['si', 'Sí', 'SI', 'x', 'X', 'true', ' sí ']) expect(esSi(v)).toBe(true)
    for (const v of ['no', 'NO', '', 'false', undefined, 'tal vez']) expect(esSi(v)).toBe(false)
  })
})

describe('parsearProductos', () => {
  const productos = parsearProductos(CSV)
  const buscar = (nombre: string) => productos.find((p) => p.nombre === nombre)!

  it('omite la fila sin nombre y carga el resto', () => {
    expect(productos.map((p) => p.nombre)).toEqual([
      'Ripple',
      'Hawas',
      'Island',
      'Turathi Blue',
      'Ámbar Real',
    ])
  })

  it('carga igual las filas marcadas con "revisar" y las que no tienen marca', () => {
    expect(buscar('Island')).toMatchObject({ marca: '', tamano: '55 ml', precioFrasco: null })
  })

  it('limpia precios y lee sí/no con variantes', () => {
    expect(buscar('Hawas')).toMatchObject({
      precioFrasco: 70000,
      frascoDisponible: true,
      decantsDisponibles: true,
      destacado: true,
    })
  })

  it('solo ofrece los decants con precio cargado', () => {
    expect(buscar('Island').decants).toEqual([{ formato: 'decant_3ml', precio: 9500 }])
    expect(decantDesde(buscar('Ripple'))).toBe(9000)
  })

  it('Turathi Blue (frasco no, decants no) no se puede sumar al carrito', () => {
    const p = buscar('Turathi Blue')
    expect(sinStock(p)).toBe(true)
    expect(esComprable(p)).toBe(false)
    expect(precioComprable(p, 'frasco')).toBeNull()
    expect(precioComprable(p, 'decant_3ml')).toBeNull()
  })

  it('frasco disponible pero sin precio: se consulta, no se compra', () => {
    const p = buscar('Island')
    expect(frascoComprable(p)).toBe(false)
    expect(sinStock(p)).toBe(false)
    expect(precioComprable(p, 'decant_3ml')).toBe(9500)
  })

  it('tolera encabezados con mayúsculas, espacios y acentos', () => {
    const csv = ` Marca ,NOMBRE,Tamaño,Precio Frasco,Decant 5ML,Frasco Disponible\nX,Prueba,50 ml,"$1.000",500,SI`
    expect(parsearProductos(csv)[0]).toMatchObject({
      marca: 'X',
      nombre: 'Prueba',
      tamano: '50 ml',
      precioFrasco: 1000,
      frascoDisponible: true,
    })
  })

  it('no rompe con texto vacío o que no es un CSV', () => {
    expect(parsearProductos('')).toEqual([])
    expect(parsearProductos('<html><body>Error</body></html>')).toEqual([])
  })

  it('da ids únicos aunque se repita el nombre', () => {
    const repetidos = parsearProductos('nombre\nHawas\nHawas')
    expect(new Set(repetidos.map((p) => p.id)).size).toBe(2)
  })
})

describe('filtrarYOrdenar', () => {
  const productos = parsearProductos(CSV)
  const nombres = (f: Partial<typeof FILTROS_INICIALES>) =>
    filtrarYOrdenar(productos, { ...FILTROS_INICIALES, ...f }).map((p) => p.nombre)

  it('destacados primero, después alfabético, sin stock al final', () => {
    expect(nombres({})).toEqual(['Hawas', 'Ámbar Real', 'Island', 'Ripple', 'Turathi Blue'])
  })

  it('busca por nombre, marca y notas sin importar acentos ni mayúsculas', () => {
    expect(nombres({ busqueda: 'AMBAR' })).toEqual(['Hawas', 'Ámbar Real'])
    expect(nombres({ busqueda: 'Marca B hawas' })).toEqual(['Hawas'])
    expect(nombres({ busqueda: 'no existe' })).toEqual([])
    expect(nombres({ busqueda: 'citrico' })).toEqual(['Ripple', 'Turathi Blue'])
  })

  it('combina filtros', () => {
    expect(nombres({ estaciones: ['invierno'] })).toEqual(['Hawas', 'Ámbar Real'])
    expect(nombres({ estaciones: ['invierno'], generos: ['femenino'] })).toEqual(['Ámbar Real'])
    expect(nombres({ soloConDecants: true })).toEqual(['Hawas', 'Island', 'Ripple'])
    expect(nombres({ soloDisponibles: true })).not.toContain('Turathi Blue')
    expect(nombres({ marca: 'marca d' })).toEqual(['Turathi Blue'])
  })

  it('ordena por precio', () => {
    expect(nombres({ orden: 'precio_asc' })[0]).toBe('Hawas')
    expect(nombres({ orden: 'precio_desc' })[0]).toBe('Ámbar Real')
    expect(nombres({ orden: 'precio_desc' }).at(-1)).toBe('Turathi Blue')
  })
})

describe('config', () => {
  it('lee clave/valor y la planilla pisa a la copia local', () => {
    const local = parsearClavesConfig('clave,valor\nnombre_tienda,Tienda\naviso,Hola\ndemo,si')
    const remota = parsearClavesConfig('Clave,Valor\nAviso,\nWhatsApp,+54 9 11 0000-0000')
    expect(armarConfig(local, remota)).toMatchObject({
      nombreTienda: 'Tienda',
      aviso: '',
      whatsapp: '5491100000000',
      demo: true,
    })
    expect(armarConfig(local, { demo: 'no' }).demo).toBe(false)
  })
})

describe('estética', () => {
  it('sale de la hoja config y tolera valores raros', () => {
    const c = armarConfig(parsearClavesConfig('clave,valor\nTema,Noche\nvista,CARRUSEL\nevento,navidad'))
    expect(c.estetica).toEqual({ tema: 'noche', vista: 'carrusel', tipografia: 'clasica', evento: 'navidad' })
    expect(armarConfig({ tema: 'fucsia', vista: '' }).estetica).toEqual({
      tema: 'clasico',
      vista: 'grilla',
      tipografia: 'clasica',
      evento: '',
    })
  })

  it('lo elegido en la demo pisa a la config', () => {
    const base = armarConfig({ tema: 'rosa' }).estetica
    expect(leerEstetica({ vista: 'lista' }, base)).toMatchObject({ tema: 'rosa', vista: 'lista' })
    expect(leerEstetica({ evento: '' }, { ...base, evento: 'navidad' }).evento).toBe('')
  })
})

describe('urlDeImagen', () => {
  it('convierte links de Google Drive y descarta lo que no es un link', () => {
    expect(urlDeImagen('https://drive.google.com/file/d/ABC_123-x/view?usp=sharing')).toBe(
      'https://drive.google.com/thumbnail?id=ABC_123-x&sz=w800',
    )
    expect(urlDeImagen('https://ejemplo.com/foto.jpg')).toBe('https://ejemplo.com/foto.jpg')
    expect(urlDeImagen('fotos/hawas.jpg', './')).toBe('./fotos/hawas.jpg')
    expect(urlDeImagen('javascript:alert(1)')).toBe('')
    expect(urlDeImagen('una foto')).toBe('')
    expect(urlDeImagen('')).toBe('')
  })
})
