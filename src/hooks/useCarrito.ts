import { useCallback, useEffect, useState } from 'react'
import {
  agregarItem,
  cambiarCantidad,
  quitarItem,
  sanearItems,
  type ItemCarrito,
} from '../lib/carrito'
import type { Formato } from '../lib/productos'

const CLAVE_ITEMS = 'senda-olfativa:carrito'
const CLAVE_CLIENTE = 'senda-olfativa:cliente'

export interface Cliente {
  nombre: string
  localidad: string
}

function leer<T>(clave: string, porDefecto: T): unknown {
  try {
    const crudo = localStorage.getItem(clave)
    return crudo ? JSON.parse(crudo) : porDefecto
  } catch {
    return porDefecto
  }
}

function guardar(clave: string, valor: unknown): void {
  try {
    localStorage.setItem(clave, JSON.stringify(valor))
  } catch {
    // Sin localStorage (modo privado, cuota llena): el carrito sigue en memoria.
  }
}

function leerCliente(): Cliente {
  const c = leer(CLAVE_CLIENTE, {}) as Partial<Cliente> | null
  return {
    nombre: typeof c?.nombre === 'string' ? c.nombre : '',
    localidad: typeof c?.localidad === 'string' ? c.localidad : '',
  }
}

/** Carrito en memoria, con copia en localStorage para que sobreviva a recargar. */
export function useCarrito() {
  const [items, setItems] = useState<ItemCarrito[]>(() => sanearItems(leer(CLAVE_ITEMS, [])))
  const [cliente, setCliente] = useState<Cliente>(leerCliente)

  useEffect(() => guardar(CLAVE_ITEMS, items), [items])
  useEffect(() => guardar(CLAVE_CLIENTE, cliente), [cliente])

  const agregar = useCallback(
    (item: ItemCarrito) => setItems((actual) => agregarItem(actual, item)),
    [],
  )
  const cambiar = useCallback(
    (id: string, formato: Formato, cantidad: number) =>
      setItems((actual) => cambiarCantidad(actual, id, formato, cantidad)),
    [],
  )
  const quitar = useCallback(
    (id: string, formato: Formato) => setItems((actual) => quitarItem(actual, id, formato)),
    [],
  )
  const vaciar = useCallback(() => setItems([]), [])

  return { items, cliente, setCliente, agregar, cambiar, quitar, vaciar }
}
