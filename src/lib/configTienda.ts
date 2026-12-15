import { parsearCsv } from './csv'
import { limpiarPrecio } from './precios'
import { leerEstetica, type Estetica } from './estetica'
import { esSi, normalizarClave } from './texto'

export interface ConfigTienda {
  nombreTienda: string
  /** Solo dígitos, con código de país. */
  whatsapp: string
  /** 0 = envío a coordinar (no se suma al total). */
  costoEnvio: number
  etiquetaEnvio: string
  textoEnvio: string
  textoPago: string
  textoDemora: string
  aviso: string
  horarioRespuesta: string
  demo: boolean
  /** Colores, vista, tipografía y evento del sitio. */
  estetica: Estetica
  /** Texto de la banda del evento (ej. Navidad). Vacío = texto genérico. */
  textoEvento: string
}

export type ClavesConfig = Record<string, string>

/** Lee la hoja "config" (clave, valor). Las claves toleran mayúsculas, espacios y acentos. */
export function parsearClavesConfig(csv: string): ClavesConfig {
  const claves: ClavesConfig = {}
  try {
    for (const fila of parsearCsv(csv)) {
      const clave = normalizarClave(fila[0])
      if (!clave || clave === 'clave') continue
      claves[clave] = (fila[1] ?? '').trim()
    }
  } catch {
    // CSV ilegible: se devuelve lo que se haya leído.
  }
  return claves
}

/**
 * Arma la configuración. `remota` (la planilla) pisa a `local` (la copia del repo)
 * clave por clave: una clave presente pero vacía en la planilla vale vacío;
 * una clave que falta toma el valor local.
 */
export function armarConfig(local: ClavesConfig, remota: ClavesConfig = {}): ConfigTienda {
  const c = { ...local, ...remota }
  return {
    nombreTienda: c.nombre_tienda || 'Catálogo',
    whatsapp: (c.whatsapp ?? '').replace(/\D/g, ''),
    costoEnvio: limpiarPrecio(c.costo_envio) ?? 0,
    etiquetaEnvio: c.etiqueta_envio || 'Envío',
    textoEnvio: c.texto_envio ?? '',
    textoPago: c.texto_pago ?? '',
    textoDemora: c.texto_demora ?? '',
    aviso: c.aviso ?? '',
    horarioRespuesta: c.horario_respuesta ?? '',
    demo: esSi(c.demo),
    estetica: leerEstetica({
      tema: c.tema,
      vista: c.vista,
      tipografia: c.tipografia,
      evento: c.evento ?? '',
    }),
    textoEvento: c.texto_evento ?? '',
  }
}
