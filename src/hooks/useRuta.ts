import { useCallback, useEffect, useRef, useState } from 'react'

const leerHash = () => decodeURIComponent(window.location.hash.replace(/^#\/?/, ''))

/**
 * Ruta mínima sobre el hash de la URL ("#/p/<id>", "#/carrito").
 * Así el botón "atrás" del celular cierra el detalle o el carrito
 * en vez de sacar al cliente del sitio, y un perfume se puede compartir por link.
 */
export function useRuta() {
  const [ruta, setRuta] = useState(leerHash)
  const abiertas = useRef(0)

  useEffect(() => {
    const alCambiar = () => setRuta(leerHash())
    window.addEventListener('hashchange', alCambiar)
    return () => window.removeEventListener('hashchange', alCambiar)
  }, [])

  const abrir = useCallback((nueva: string) => {
    abiertas.current += 1
    window.location.hash = `/${nueva}`
  }, [])

  const cerrar = useCallback(() => {
    if (abiertas.current > 0) {
      abiertas.current -= 1
      window.history.back()
    } else {
      // Se entró directo por un link al detalle: no hay "atrás" dentro del sitio.
      window.history.replaceState(null, '', window.location.pathname + window.location.search)
      setRuta('')
    }
  }, [])

  return { ruta, abrir, cerrar }
}
