import { useState, type ReactNode } from 'react'
import {
  EVENTOS,
  TEMAS,
  TIPOGRAFIAS,
  VISTAS,
  type Estetica,
} from '../lib/estetica'

interface Props {
  estetica: Estetica
  hayCambios: boolean
  alCambiar: (cambio: Partial<Estetica>) => void
  alRestablecer: () => void
}

function Grupo({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <fieldset className="min-w-0">
      <legend className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/60">
        {titulo}
      </legend>
      <div className="-mx-4 mt-1 flex gap-1.5 overflow-x-auto px-4 pb-1 [scrollbar-width:none]">{children}</div>
    </fieldset>
  )
}

function Opcion({
  activa,
  alElegir,
  children,
}: {
  activa: boolean
  alElegir: () => void
  children: ReactNode
}) {
  return (
    <button
      type="button"
      aria-pressed={activa}
      onClick={alElegir}
      className={`flex min-h-10 shrink-0 items-center gap-2 rounded-full border px-3.5 text-sm font-medium ${
        activa
          ? 'border-white bg-white text-neutral-900'
          : 'border-white/25 text-white hover:border-white/60'
      }`}
    >
      {children}
    </button>
  )
}

/**
 * Barra exclusiva de la demo: deja probar colores, vistas, tipografía y un evento.
 * Solo aparece con `demo = si` en la hoja config. En el sitio final no existe:
 * la estética elegida se fija desde la planilla.
 */
export function BarraDemo({ estetica, hayCambios, alCambiar, alRestablecer }: Props) {
  const [abierta, setAbierta] = useState(false)

  return (
    <div className="bg-neutral-900 text-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-1.5">
        <p className="text-xs text-white/70">
          <span className="font-semibold uppercase tracking-widest text-white">Demo</span>
          <span className="hidden sm:inline"> · probá cómo podría verse tu tienda</span>
        </p>
        <button
          type="button"
          onClick={() => setAbierta(!abierta)}
          aria-expanded={abierta}
          aria-controls="panel-esteticas"
          className="flex min-h-9 items-center gap-2 rounded-full bg-white px-4 text-sm font-semibold text-neutral-900 hover:bg-white/90"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
            <path d="M12 3a9 9 0 1 0 0 18c1.2 0 2-.9 2-2 0-1.300-1-1.700-1-2.800 0-1 .8-1.700 1.800-1.700H17a4 4 0 0 0 4-4c0-4.100-4-7.500-9-7.500Z" strokeLinejoin="round" />
            <circle cx="7.500" cy="12" r="1" fill="currentColor" />
            <circle cx="10" cy="7.500" r="1" fill="currentColor" />
            <circle cx="15" cy="7.500" r="1" fill="currentColor" />
          </svg>
          Estéticas
          <span aria-hidden>{abierta ? '▴' : '▾'}</span>
        </button>
      </div>

      {abierta && (
        <div id="panel-esteticas" className="border-t border-white/15">
          <div className="mx-auto grid max-w-6xl gap-2.5 px-4 py-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
            <Grupo titulo="Colores">
              {TEMAS.map((t) => (
                <Opcion
                  key={t.id}
                  activa={estetica.tema === t.id && !estetica.evento}
                  alElegir={() => alCambiar({ tema: t.id, evento: '' })}
                >
                  <span
                    className="h-4 w-4 rounded-full border border-white/50"
                    style={{ background: t.muestra }}
                    aria-hidden
                  />
                  {t.nombre}
                </Opcion>
              ))}
            </Grupo>
            <Grupo titulo="Vista del catálogo">
              {VISTAS.map((v) => (
                <Opcion
                  key={v.id}
                  activa={estetica.vista === v.id}
                  alElegir={() => alCambiar({ vista: v.id })}
                >
                  {v.nombre}
                </Opcion>
              ))}
            </Grupo>
            <Grupo titulo="Tipografía">
              {TIPOGRAFIAS.map((t) => (
                <Opcion
                  key={t.id}
                  activa={estetica.tipografia === t.id}
                  alElegir={() => alCambiar({ tipografia: t.id })}
                >
                  {t.nombre}
                </Opcion>
              ))}
            </Grupo>
            <Grupo titulo="Edición especial">
              {EVENTOS.map((e) => (
                <Opcion
                  key={e.id || 'ninguno'}
                  activa={estetica.evento === e.id}
                  alElegir={() => alCambiar({ evento: e.id })}
                >
                  {e.nombre}
                </Opcion>
              ))}
            </Grupo>
          </div>
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 pb-3 text-xs text-white/60">
            <p>Solo en la demo: en tu tienda queda fija la que elijas.</p>
            {hayCambios && (
              <button
                type="button"
                onClick={alRestablecer}
                className="min-h-9 font-medium text-white underline underline-offset-2"
              >
                Volver al original
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

const COPOS = Array.from({ length: 22 }, (_, i) => ({
  izquierda: (i * 37 + 11) % 100,
  tamano: 3 + ((i * 7) % 4),
  duracion: 9 + ((i * 5) % 9),
  demora: -((i * 13) % 17),
}))

/** Nieve suave para el especial de Navidad. No tapa nada ni recibe toques. */
export function Nieve() {
  return (
    <div className="nieve" aria-hidden>
      {COPOS.map((c, i) => (
        <span
          key={i}
          style={{
            left: `${c.izquierda}%`,
            width: c.tamano,
            height: c.tamano,
            animationDuration: `${c.duracion}s`,
            animationDelay: `${c.demora}s`,
          }}
        />
      ))}
    </div>
  )
}
