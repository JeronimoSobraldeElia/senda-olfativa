import { useState } from 'react'
import { contarFiltros, FILTROS_INICIALES, type Filtros, type Orden } from '../lib/filtros'
import { ESTACIONES, GENEROS, MOMENTOS } from '../lib/uso'
import { IconoCerrar, IconoFiltros, IconoLupa } from './Iconos'

interface Props {
  filtros: Filtros
  marcas: string[]
  alCambiar: (f: Filtros) => void
}

function alternar<T>(lista: T[], valor: T): T[] {
  return lista.includes(valor) ? lista.filter((v) => v !== valor) : [...lista, valor]
}

function Grupo<T extends string>({
  titulo,
  opciones,
  elegidas,
  alElegir,
}: {
  titulo: string
  opciones: { id: T; nombre: string }[]
  elegidas: T[]
  alElegir: (id: T) => void
}) {
  return (
    <fieldset>
      <legend className="text-xs font-semibold uppercase tracking-[0.12em] text-humo">
        {titulo}
      </legend>
      <div className="mt-2 flex flex-wrap gap-2">
        {opciones.map((o) => {
          const activa = elegidas.includes(o.id)
          return (
            <button
              key={o.id}
              type="button"
              aria-pressed={activa}
              onClick={() => alElegir(o.id)}
              className={`min-h-11 rounded-full border px-4 text-sm font-medium ${
                activa
                  ? 'border-tinta bg-tinta text-fondo'
                  : 'border-borde bg-papel text-tinta hover:border-humo'
              }`}
            >
              {o.nombre}
            </button>
          )
        })}
      </div>
    </fieldset>
  )
}

function Interruptor({
  etiqueta,
  activo,
  alCambiar,
}: {
  etiqueta: string
  activo: boolean
  alCambiar: (v: boolean) => void
}) {
  return (
    <label className="flex min-h-11 cursor-pointer items-center gap-3 text-[15px]">
      <input
        type="checkbox"
        checked={activo}
        onChange={(e) => alCambiar(e.target.checked)}
        className="h-5 w-5 accent-tinta"
      />
      {etiqueta}
    </label>
  )
}

const control = 'h-12 rounded-lg border border-borde bg-papel text-base text-tinta'

export function PanelFiltros({ filtros: f, marcas, alCambiar }: Props) {
  const [abierto, setAbierto] = useState(false)
  const activos = contarFiltros(f)

  return (
    <section aria-label="Buscar y filtrar" className="space-y-3">
      <div className="relative">
        <IconoLupa className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-humo" />
        <input
          type="search"
          inputMode="search"
          enterKeyHint="search"
          value={f.busqueda}
          onChange={(e) => alCambiar({ ...f, busqueda: e.target.value })}
          placeholder="Buscá por nombre, marca o notas"
          aria-label="Buscar perfumes por nombre, marca o notas"
          className={`${control} w-full pl-11 pr-11 placeholder:text-humo/70 [&::-webkit-search-cancel-button]:hidden`}
        />
        {f.busqueda && (
          <button
            type="button"
            onClick={() => alCambiar({ ...f, busqueda: '' })}
            aria-label="Borrar búsqueda"
            className="absolute right-0.5 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center text-humo hover:text-tinta"
          >
            <IconoCerrar width={18} height={18} />
          </button>
        )}
      </div>

      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setAbierto(!abierto)}
          aria-expanded={abierto}
          aria-controls="panel-filtros"
          className={`${control} flex shrink-0 items-center gap-2 px-4 text-[15px] font-medium hover:border-humo`}
        >
          <IconoFiltros width={18} height={18} />
          Filtros
          {activos > 0 && (
            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-tinta px-1 text-xs font-semibold text-fondo">
              {activos}
            </span>
          )}
        </button>
        <select
          value={f.orden}
          onChange={(e) => alCambiar({ ...f, orden: e.target.value as Orden })}
          aria-label="Ordenar"
          className={`${control} min-w-0 flex-1 px-3 text-[15px]`}
        >
          <option value="destacados">Orden: destacados y A–Z</option>
          <option value="precio_asc">Precio: menor a mayor</option>
          <option value="precio_desc">Precio: mayor a menor</option>
        </select>
      </div>

      {abierto && (
        <div
          id="panel-filtros"
          className="space-y-5 rounded-xl border border-borde bg-papel/60 p-4"
        >
          <Grupo
            titulo="Estación"
            opciones={ESTACIONES}
            elegidas={f.estaciones}
            alElegir={(id) => alCambiar({ ...f, estaciones: alternar(f.estaciones, id) })}
          />
          <Grupo
            titulo="Momento"
            opciones={MOMENTOS}
            elegidas={f.momentos}
            alElegir={(id) => alCambiar({ ...f, momentos: alternar(f.momentos, id) })}
          />
          <Grupo
            titulo="Género"
            opciones={GENEROS}
            elegidas={f.generos}
            alElegir={(id) => alCambiar({ ...f, generos: alternar(f.generos, id) })}
          />
          {marcas.length > 0 && (
            <label className="block">
              <span className="text-xs font-semibold uppercase tracking-[0.12em] text-humo">
                Marca
              </span>
              <select
                value={f.marca}
                onChange={(e) => alCambiar({ ...f, marca: e.target.value })}
                className={`${control} mt-2 block w-full px-3 text-[15px]`}
              >
                <option value="">Todas las marcas</option>
                {marcas.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </label>
          )}
          <div>
            <Interruptor
              etiqueta="Solo con decants"
              activo={f.soloConDecants}
              alCambiar={(v) => alCambiar({ ...f, soloConDecants: v })}
            />
            <Interruptor
              etiqueta="Solo disponibles"
              activo={f.soloDisponibles}
              alCambiar={(v) => alCambiar({ ...f, soloDisponibles: v })}
            />
          </div>
          {activos > 0 && (
            <button
              type="button"
              onClick={() =>
                alCambiar({ ...FILTROS_INICIALES, busqueda: f.busqueda, orden: f.orden })
              }
              className="min-h-11 text-sm font-medium text-bronce-oscuro underline underline-offset-2"
            >
              Quitar filtros
            </button>
          )}
        </div>
      )}
    </section>
  )
}
