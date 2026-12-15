import {
  decantsComprables,
  esComprable,
  precioMinimo,
  sinStock,
  type Producto,
} from './productos'
import { normalizar } from './texto'
import type { Estacion, Genero, Momento } from './uso'

export type Orden = 'destacados' | 'precio_asc' | 'precio_desc'

export interface Filtros {
  busqueda: string
  estaciones: Estacion[]
  momentos: Momento[]
  generos: Genero[]
  marca: string
  soloConDecants: boolean
  soloDisponibles: boolean
  orden: Orden
}

export const FILTROS_INICIALES: Filtros = {
  busqueda: '',
  estaciones: [],
  momentos: [],
  generos: [],
  marca: '',
  soloConDecants: false,
  soloDisponibles: false,
  orden: 'destacados',
}

/** Cuántos filtros hay activos (sin contar búsqueda ni orden). */
export function contarFiltros(f: Filtros): number {
  return (
    f.estaciones.length +
    f.momentos.length +
    f.generos.length +
    (f.marca ? 1 : 0) +
    (f.soloConDecants ? 1 : 0) +
    (f.soloDisponibles ? 1 : 0)
  )
}

/** Marcas presentes en el catálogo, sin repetir, en orden alfabético. */
export function marcasDe(productos: Producto[]): string[] {
  const porClave = new Map<string, string>()
  for (const p of productos) {
    const clave = normalizar(p.marca)
    if (clave && !porClave.has(clave)) porClave.set(clave, p.marca)
  }
  return [...porClave.values()].sort((a, b) => a.localeCompare(b, 'es'))
}

const coincide = <T>(elegidos: T[], delProducto: T[]) =>
  elegidos.length === 0 || elegidos.some((e) => delProducto.includes(e))

/**
 * Filtra y ordena. Dentro de un grupo (ej. estación) alcanza con coincidir en una;
 * entre grupos tienen que cumplirse todos. Los sin stock van siempre al final.
 */
export function filtrarYOrdenar(productos: Producto[], f: Filtros): Producto[] {
  const palabras = normalizar(f.busqueda).split(' ').filter(Boolean)
  const marca = normalizar(f.marca)

  const filtrados = productos.filter((p) => {
    if (palabras.some((palabra) => !p.busqueda.includes(palabra))) return false
    if (!coincide(f.estaciones, p.etiquetas.estaciones)) return false
    if (!coincide(f.momentos, p.etiquetas.momentos)) return false
    if (!coincide(f.generos, p.etiquetas.generos)) return false
    if (marca && normalizar(p.marca) !== marca) return false
    if (f.soloConDecants && !decantsComprables(p)) return false
    if (f.soloDisponibles && !esComprable(p)) return false
    return true
  })

  const alfabetico = (a: Producto, b: Producto) =>
    a.nombre.localeCompare(b.nombre, 'es', { sensitivity: 'base' }) ||
    a.marca.localeCompare(b.marca, 'es', { sensitivity: 'base' })

  return filtrados.sort((a, b) => {
    const stock = Number(sinStock(a)) - Number(sinStock(b))
    if (stock !== 0) return stock
    if (f.orden === 'destacados') {
      return Number(b.destacado) - Number(a.destacado) || alfabetico(a, b)
    }
    const pa = precioMinimo(a)
    const pb = precioMinimo(b)
    if (pa === null || pb === null) {
      if (pa === pb) return alfabetico(a, b)
      return pa === null ? 1 : -1
    }
    return (f.orden === 'precio_asc' ? pa - pb : pb - pa) || alfabetico(a, b)
  })
}
