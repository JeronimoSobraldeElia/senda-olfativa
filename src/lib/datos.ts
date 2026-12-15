import { FUENTES } from '../config'
import { armarConfig, parsearClavesConfig, type ConfigTienda } from './configTienda'
import { parsearProductos, type Producto } from './productos'

export type Origen = 'planilla' | 'local'

export interface Datos {
  productos: Producto[]
  config: ConfigTienda
  origenProductos: Origen
  origenConfig: Origen
}

/** Baja un texto con tiempo máximo. Devuelve null si falla o no parece un CSV. */
async function bajarCsv(url: string, tiempoMaximoMs: number): Promise<string | null> {
  if (!url) return null
  const control = new AbortController()
  const reloj = setTimeout(() => control.abort(), tiempoMaximoMs)
  try {
    const r = await fetch(url, { cache: 'no-store', signal: control.signal })
    if (!r.ok) return null
    const texto = await r.text()
    // Si la planilla no está publicada, Google responde una página HTML.
    if (/^\s*<(!doctype|html)/i.test(texto)) return null
    return texto
  } catch {
    return null
  } finally {
    clearTimeout(reloj)
  }
}

function rutaLocal(ruta: string): string {
  return `${import.meta.env.BASE_URL}${ruta}`
}

/**
 * Carga productos y config. Primero intenta la planilla; si no hay URL,
 * no responde o viene vacía, usa la copia local. Nunca tira error.
 */
export async function cargarDatos(): Promise<Datos> {
  const t = FUENTES.tiempoMaximoMs
  const [remotoProductos, remotoConfig, localConfig] = await Promise.all([
    bajarCsv(FUENTES.urlProductos, t),
    bajarCsv(FUENTES.urlConfig, t),
    bajarCsv(rutaLocal(FUENTES.localConfig), t),
  ])

  let productos = remotoProductos ? parsearProductos(remotoProductos) : []
  let origenProductos: Origen = 'planilla'
  if (productos.length === 0) {
    origenProductos = 'local'
    const local = await bajarCsv(rutaLocal(FUENTES.localProductos), t)
    productos = local ? parsearProductos(local) : []
  }

  const clavesLocales = parsearClavesConfig(localConfig ?? '')
  const clavesRemotas = parsearClavesConfig(remotoConfig ?? '')
  const hayRemota = Object.keys(clavesRemotas).length > 0

  return {
    productos,
    config: armarConfig(clavesLocales, clavesRemotas),
    origenProductos,
    origenConfig: hayRemota ? 'planilla' : 'local',
  }
}
