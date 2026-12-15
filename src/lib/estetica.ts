import { normalizarClave } from './texto'

export type Tema = 'clasico' | 'noche' | 'esmeralda' | 'rosa'
export type Vista = 'grilla' | 'carrusel' | 'lista'
export type Tipografia = 'clasica' | 'moderna'
export type Evento = '' | 'navidad'

export interface Estetica {
  tema: Tema
  vista: Vista
  tipografia: Tipografia
  evento: Evento
}

export const ESTETICA_INICIAL: Estetica = {
  tema: 'clasico',
  vista: 'grilla',
  tipografia: 'clasica',
  evento: '',
}

/** `muestra`: color representativo para el botón del selector. */
export const TEMAS: { id: Tema; nombre: string; muestra: string }[] = [
  { id: 'clasico', nombre: 'Clásico', muestra: '#8a5a2b' },
  { id: 'noche', nombre: 'Noche', muestra: '#0e1424' },
  { id: 'esmeralda', nombre: 'Esmeralda', muestra: '#1f6b4f' },
  { id: 'rosa', nombre: 'Rosé', muestra: '#8e3b4a' },
]
export const VISTAS: { id: Vista; nombre: string }[] = [
  { id: 'grilla', nombre: 'Grilla' },
  { id: 'carrusel', nombre: 'Carrusel' },
  { id: 'lista', nombre: 'Lista' },
]
export const TIPOGRAFIAS: { id: Tipografia; nombre: string }[] = [
  { id: 'clasica', nombre: 'Clásica' },
  { id: 'moderna', nombre: 'Moderna' },
]
export const EVENTOS: { id: Evento; nombre: string }[] = [
  { id: '', nombre: 'Ninguno' },
  { id: 'navidad', nombre: 'Navidad' },
]

function elegir<T extends string>(valor: unknown, opciones: { id: T }[], porDefecto: T): T {
  const v = normalizarClave(valor)
  return opciones.find((o) => o.id === v)?.id ?? porDefecto
}

/**
 * Lee una estética desde texto libre (la hoja config o lo guardado en el navegador).
 * Cualquier valor que no se reconozca cae al valor por defecto.
 */
export function leerEstetica(
  crudo: Partial<Record<keyof Estetica, unknown>> | null | undefined,
  base: Estetica = ESTETICA_INICIAL,
): Estetica {
  const c = crudo ?? {}
  return {
    tema: elegir(c.tema, TEMAS, base.tema),
    vista: elegir(c.vista, VISTAS, base.vista),
    tipografia: elegir(c.tipografia, TIPOGRAFIAS, base.tipografia),
    evento: c.evento === undefined ? base.evento : elegir(c.evento, EVENTOS, ''),
  }
}
