import { useEffect, useState } from 'react'
import { leerEstetica, type Estetica } from '../lib/estetica'

const CLAVE = 'senda-olfativa:estetica-demo'

function leerGuardada(): Partial<Estetica> | null {
  try {
    const crudo = localStorage.getItem(CLAVE)
    return crudo ? (JSON.parse(crudo) as Partial<Estetica>) : null
  } catch {
    return null
  }
}

/**
 * Estética vigente. Sale de la hoja config; en modo demo, lo que se elija
 * en la barra de demo la pisa solo en este navegador.
 * Aplica el resultado como atributos en <html>, de donde lo toma el CSS.
 */
export function useEstetica(deConfig: Estetica, demo: boolean) {
  const [elegida, setElegida] = useState<Partial<Estetica> | null>(leerGuardada)
  const estetica = demo && elegida ? leerEstetica(elegida, deConfig) : deConfig

  useEffect(() => {
    const raiz = document.documentElement
    raiz.dataset.tema = estetica.tema
    raiz.dataset.tipografia = estetica.tipografia
    if (estetica.evento) raiz.dataset.evento = estetica.evento
    else delete raiz.dataset.evento
  }, [estetica.tema, estetica.tipografia, estetica.evento])

  useEffect(() => {
    try {
      if (elegida) localStorage.setItem(CLAVE, JSON.stringify(elegida))
      else localStorage.removeItem(CLAVE)
    } catch {
      // Sin localStorage: la elección dura mientras la página esté abierta.
    }
  }, [elegida])

  return {
    estetica,
    hayCambios: demo && elegida !== null,
    cambiar: (cambio: Partial<Estetica>) => setElegida((previa) => ({ ...previa, ...cambio })),
    restablecer: () => setElegida(null),
  }
}
