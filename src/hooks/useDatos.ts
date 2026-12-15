import { useEffect, useState } from 'react'
import { cargarDatos, type Datos } from '../lib/datos'

/** Carga la planilla (o la copia local) una vez al abrir la página. */
export function useDatos(): { datos: Datos | null; cargando: boolean } {
  const [datos, setDatos] = useState<Datos | null>(null)
  const [cargando, setCargando] = useState(true)

  useEffect(() => {
    let vigente = true
    cargarDatos()
      .then((d) => {
        if (vigente) setDatos(d)
      })
      .catch(() => {
        // cargarDatos no debería fallar; si pasa, se muestra el estado vacío.
      })
      .finally(() => {
        if (vigente) setCargando(false)
      })
    return () => {
      vigente = false
    }
  }, [])

  return { datos, cargando }
}
