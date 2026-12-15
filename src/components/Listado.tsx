import type { Vista } from '../lib/estetica'
import { formatearPrecio } from '../lib/precios'
import { precioMinimo, sinStock, type Producto } from '../lib/productos'
import { Imagen } from './Imagen'
import { Tarjeta } from './Tarjeta'

interface Props {
  productos: Producto[]
  vista: Vista
  alAbrir: (p: Producto) => void
}

/** Agrupa para el carrusel: destacados primero, después una fila por marca. */
export function agruparParaCarrusel(productos: Producto[]): { titulo: string; items: Producto[] }[] {
  const grupos = new Map<string, Producto[]>()
  const sinMarca: Producto[] = []
  for (const p of productos) {
    if (!p.marca) {
      sinMarca.push(p)
      continue
    }
    const clave = p.marca.toLowerCase()
    if (!grupos.has(clave)) grupos.set(clave, [])
    grupos.get(clave)!.push(p)
  }
  const filas = [...grupos.values()]
    .sort((a, b) => b.length - a.length || a[0].marca.localeCompare(b[0].marca, 'es'))
    .map((items) => ({ titulo: items[0].marca, items }))
  const destacados = productos.filter((p) => p.destacado && !sinStock(p))
  if (destacados.length > 0) filas.unshift({ titulo: 'Destacados', items: destacados })
  if (sinMarca.length > 0) filas.push({ titulo: 'Más perfumes', items: sinMarca })
  return filas
}

function Fila({ producto: p, alAbrir }: { producto: Producto; alAbrir: (p: Producto) => void }) {
  const agotado = sinStock(p)
  const desde = precioMinimo(p)
  return (
    <li>
      <button
        type="button"
        onClick={() => alAbrir(p)}
        className="flex w-full items-center gap-3 py-2.5 text-left hover:bg-arena/60"
      >
        <Imagen
          src={p.imagen}
          className={`h-16 w-16 shrink-0 rounded-lg ${agotado ? 'opacity-50 grayscale' : ''}`}
        />
        <span className={`min-w-0 flex-1 ${agotado ? 'text-humo' : ''}`}>
          {p.marca && (
            <span className="block text-[11px] font-medium uppercase tracking-[0.14em] text-humo">
              {p.marca}
            </span>
          )}
          <span className="block font-titulo text-xl font-semibold leading-tight break-words">
            {p.nombre}
          </span>
          {p.notas.length > 0 && (
            <span className="block truncate text-[13px] text-humo">{p.notas.join(' · ')}</span>
          )}
        </span>
        <span className="shrink-0 text-right text-sm">
          {agotado ? (
            <span className="rounded-full bg-tinta px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-fondo">
              Sin stock
            </span>
          ) : desde !== null ? (
            <>
              <span className="block text-xs text-humo">desde</span>
              <span className="font-semibold tabular-nums">{formatearPrecio(desde)}</span>
            </>
          ) : (
            <span className="font-medium text-bronce-oscuro">Consultar</span>
          )}
        </span>
      </button>
    </li>
  )
}

/** El catálogo en la vista elegida: grilla, carrusel por marca o lista compacta. */
export function Listado({ productos, vista, alAbrir }: Props) {
  if (vista === 'lista') {
    return (
      <ul className="divide-y divide-borde border-y border-borde">
        {productos.map((p) => (
          <Fila key={p.id} producto={p} alAbrir={alAbrir} />
        ))}
      </ul>
    )
  }

  if (vista === 'carrusel') {
    return (
      <div className="space-y-6">
        {agruparParaCarrusel(productos).map((grupo) => (
          <section key={grupo.titulo} aria-label={grupo.titulo}>
            <div className="mb-2 flex items-baseline justify-between gap-3">
              <h2 className="font-titulo text-2xl font-semibold leading-tight">{grupo.titulo}</h2>
              <p className="shrink-0 text-xs text-humo">
                {grupo.items.length} {grupo.items.length === 1 ? 'perfume' : 'perfumes'}
              </p>
            </div>
            <ul className="carrusel">
              {grupo.items.map((p) => (
                <Tarjeta key={p.id} producto={p} alAbrir={alAbrir} />
              ))}
            </ul>
          </section>
        ))}
      </div>
    )
  }

  return (
    <ul className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
      {productos.map((p) => (
        <Tarjeta key={p.id} producto={p} alAbrir={alAbrir} />
      ))}
    </ul>
  )
}
