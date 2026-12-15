import { formatearPrecio } from '../lib/precios'
import { decantDesde, frascoComprable, sinStock, type Producto } from '../lib/productos'
import { Imagen } from './Imagen'

interface Props {
  producto: Producto
  alAbrir: (p: Producto) => void
}

export function Tarjeta({ producto: p, alAbrir }: Props) {
  const agotado = sinStock(p)
  const desde = decantDesde(p)

  return (
    <li className="h-full">
      <button
        type="button"
        onClick={() => alAbrir(p)}
        className="group flex h-full w-full flex-col overflow-hidden rounded-xl border border-borde bg-papel text-left transition-shadow hover:shadow-[0_6px_24px_rgb(31_27_22/0.08)]"
      >
        <div className="relative w-full">
          <Imagen
            src={p.imagen}
            semilla={p.nombre}
            className={`aspect-square w-full ${agotado ? 'opacity-50 grayscale' : ''}`}
          />
          {agotado ? (
            <span className="absolute left-2 top-2 rounded-full bg-tinta px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-fondo">
              Sin stock
            </span>
          ) : (
            p.destacado && (
              <span className="absolute left-2 top-2 rounded-full bg-papel/95 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-bronce-oscuro">
                Destacado
              </span>
            )
          )}
        </div>

        <div className={`flex flex-1 flex-col p-3 sm:p-4 ${agotado ? 'text-humo' : ''}`}>
          {p.marca && (
            <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-humo">
              {p.marca}
            </p>
          )}
          <h3 className="font-titulo text-[1.35rem] font-semibold leading-[1.1] break-words group-hover:text-bronce-oscuro">
            {p.nombre}
          </h3>
          {p.notas.length > 0 && (
            <p className="mt-1.5 line-clamp-2 text-[13px] leading-snug text-humo">
              {p.notas.join(' · ')}
            </p>
          )}
          {p.uso && <p className="mt-1 line-clamp-2 text-xs leading-snug text-humo">{p.uso}</p>}

          <div className="mt-auto pt-3 text-sm leading-snug">
            {agotado ? (
              <p className="text-humo">Por ahora no hay stock</p>
            ) : (
              <>
                {p.decantsDisponibles && desde !== null && (
                  <p>
                    <span className="text-humo">Decants desde </span>
                    <span className="font-semibold tabular-nums">{formatearPrecio(desde)}</span>
                  </p>
                )}
                <p>
                  <span className="text-humo">Frasco{p.tamano ? ` ${p.tamano}` : ''} </span>
                  {frascoComprable(p) ? (
                    <span className="font-semibold tabular-nums">
                      {formatearPrecio(p.precioFrasco as number)}
                    </span>
                  ) : (
                    <span className="font-medium text-bronce-oscuro">
                      {p.frascoDisponible ? 'consultar precio' : 'consultar'}
                    </span>
                  )}
                </p>
              </>
            )}
          </div>
        </div>
      </button>
    </li>
  )
}
