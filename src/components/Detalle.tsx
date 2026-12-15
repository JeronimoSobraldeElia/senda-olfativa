import { useState } from 'react'
import type { ItemCarrito } from '../lib/carrito'
import { limitarCantidad } from '../lib/carrito'
import { formatearPrecio } from '../lib/precios'
import {
  esComprable,
  frascoComprable,
  NOMBRE_FORMATO,
  precioComprable,
  sinStock,
  type Formato,
  type Producto,
} from '../lib/productos'
import { urlWhatsApp } from '../lib/whatsapp'
import { Cantidad } from './Cantidad'
import { Hoja } from './Hoja'
import { IconoWhatsApp } from './Iconos'
import { Imagen } from './Imagen'

interface Props {
  producto: Producto
  whatsapp: string
  alCerrar: () => void
  alAgregar: (item: ItemCarrito) => void
}

interface Opcion {
  formato: Formato
  titulo: string
  precio: number | null
  comprable: boolean
  /** Texto a la derecha cuando no se puede comprar. */
  estado: string
}

const mayuscula = (t: string) => t.charAt(0).toUpperCase() + t.slice(1)

function opcionesDe(p: Producto): Opcion[] {
  const opciones: Opcion[] = p.decants.map((d) => ({
    formato: d.formato,
    titulo: mayuscula(NOMBRE_FORMATO[d.formato]),
    precio: d.precio,
    comprable: p.decantsDisponibles,
    estado: 'Sin stock',
  }))
  opciones.push({
    formato: 'frasco',
    titulo: `Frasco completo${p.tamano ? ` · ${p.tamano}` : ''}`,
    precio: p.precioFrasco,
    comprable: frascoComprable(p),
    estado: 'Consultar',
  })
  return opciones
}

export function Detalle({ producto: p, whatsapp, alCerrar, alAgregar }: Props) {
  const opciones = opcionesDe(p)
  const [formato, setFormato] = useState<Formato | null>(
    () => opciones.find((o) => o.comprable)?.formato ?? null,
  )
  const [cantidad, setCantidad] = useState(1)

  const precio = formato ? precioComprable(p, formato) : null
  const hayDecantsSinStock = p.decants.length > 0 && !p.decantsDisponibles
  const consulta = urlWhatsApp(
    whatsapp,
    `Hola, quería consultar por ${p.nombre}${p.marca ? ` (${p.marca})` : ''}.`,
  )

  const pie = esComprable(p) ? (
    <div className="flex items-center gap-3">
      <Cantidad valor={cantidad} alCambiar={(n) => setCantidad(limitarCantidad(n))} etiqueta={p.nombre} />
      <button
        type="button"
        disabled={!formato || precio === null}
        onClick={() => formato && alAgregar({ id: p.id, formato, cantidad })}
        className="flex min-h-12 flex-1 items-center justify-center rounded-full bg-tinta px-4 text-[15px] font-semibold text-fondo hover:bg-bronce-oscuro disabled:bg-borde disabled:text-humo"
      >
        {precio !== null ? `Agregar · ${formatearPrecio(precio * cantidad)}` : 'Elegí un formato'}
      </button>
    </div>
  ) : whatsapp ? (
    <a
      href={consulta}
      target="_blank"
      rel="noopener noreferrer"
      className="flex min-h-12 items-center justify-center gap-2 rounded-full border border-tinta px-4 text-[15px] font-semibold hover:bg-arena"
    >
      <IconoWhatsApp />
      Consultar por WhatsApp
    </a>
  ) : undefined

  return (
    <Hoja titulo={p.nombre} alCerrar={alCerrar} pie={pie}>
      <Imagen src={p.imagen} semilla={p.nombre} className="aspect-square w-full rounded-xl" />

      <div className="mt-4">
        {p.marca && (
          <p className="text-xs font-medium uppercase tracking-[0.14em] text-humo">{p.marca}</p>
        )}
        {sinStock(p) && (
          <p className="mt-2 inline-block rounded-full bg-tinta px-3 py-1 text-xs font-semibold uppercase tracking-wider text-fondo">
            Sin stock
          </p>
        )}
        {p.notas.length > 0 && (
          <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="Notas olfativas">
            {p.notas.map((nota, i) => (
              <li key={i} className="rounded-full bg-arena px-3 py-1 text-[13px] text-tinta">
                {nota}
              </li>
            ))}
          </ul>
        )}
        {p.uso && <p className="mt-3 text-sm leading-relaxed text-humo">{p.uso}</p>}
      </div>

      <fieldset className="mt-6">
        <legend className="text-sm font-semibold">Elegí el formato</legend>
        {hayDecantsSinStock && (
          <p className="mt-1 text-sm font-medium text-alerta">Sin stock de decants</p>
        )}
        <div className="mt-3 space-y-2">
          {opciones.map((o) => {
            const elegido = formato === o.formato
            return (
              <label
                key={o.formato}
                className={`flex min-h-14 items-center gap-3 rounded-xl border px-4 py-3 ${
                  !o.comprable
                    ? 'border-borde bg-arena/50 text-humo'
                    : elegido
                      ? 'cursor-pointer border-tinta bg-papel shadow-[inset_0_0_0_1px_var(--color-tinta)]'
                      : 'cursor-pointer border-borde bg-papel hover:border-humo'
                }`}
              >
                <input
                  type="radio"
                  name="formato"
                  className="h-5 w-5 shrink-0 accent-tinta"
                  checked={elegido}
                  disabled={!o.comprable}
                  onChange={() => setFormato(o.formato)}
                />
                <span className="flex-1 text-[15px] font-medium">{o.titulo}</span>
                {o.comprable && o.precio !== null ? (
                  <span className="text-[15px] font-semibold tabular-nums">
                    {formatearPrecio(o.precio)}
                  </span>
                ) : (
                  <span className="text-sm font-medium">{o.estado}</span>
                )}
              </label>
            )
          })}
        </div>
        {!frascoComprable(p) && esComprable(p) && whatsapp && (
          <p className="mt-3 text-sm text-humo">
            ¿Querés el frasco?{' '}
            <a
              href={consulta}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-bronce-oscuro underline underline-offset-2"
            >
              Consultá por WhatsApp
            </a>
          </p>
        )}
      </fieldset>
    </Hoja>
  )
}
