import { useEffect, useMemo, useState } from 'react'
import { BarraDemo, Nieve } from './components/BarraDemo'
import { Carrito } from './components/Carrito'
import { Detalle } from './components/Detalle'
import { PanelFiltros } from './components/Filtros'
import { IconoBolsa } from './components/Iconos'
import { Listado } from './components/Listado'
import { WHATSAPP_PRUEBA } from './config'
import { useCarrito } from './hooks/useCarrito'
import { useDatos } from './hooks/useDatos'
import { useEstetica } from './hooks/useEstetica'
import { useRuta } from './hooks/useRuta'
import { calcularTotales, resolverCarrito, type ItemCarrito } from './lib/carrito'
import { armarConfig } from './lib/configTienda'
import { FILTROS_INICIALES, filtrarYOrdenar, marcasDe, type Filtros } from './lib/filtros'
import { formatearPrecio } from './lib/precios'

const CONFIG_VACIA = armarConfig({})

function Esqueleto() {
  return (
    <div role="status" aria-live="polite">
      <p className="mb-4 text-sm text-humo">Cargando el catálogo…</p>
      <ul className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4" aria-hidden>
        {Array.from({ length: 8 }, (_, i) => (
          <li key={i} className="cargando overflow-hidden rounded-xl border border-borde bg-papel">
            <div className="aspect-square bg-arena" />
            <div className="space-y-2 p-4">
              <div className="h-3 w-1/3 rounded bg-arena" />
              <div className="h-5 w-3/4 rounded bg-arena" />
              <div className="h-3 w-full rounded bg-arena" />
              <div className="h-4 w-1/2 rounded bg-arena" />
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default function App() {
  const { datos, cargando } = useDatos()
  const carrito = useCarrito()
  const { ruta, abrir, cerrar } = useRuta()
  const [filtros, setFiltros] = useState<Filtros>(FILTROS_INICIALES)
  const [aviso, setAviso] = useState('')

  const config = datos?.config ?? CONFIG_VACIA
  const productos = useMemo(() => datos?.productos ?? [], [datos])
  const { estetica, hayCambios, cambiar, restablecer } = useEstetica(config.estetica, config.demo)
  const whatsapp = WHATSAPP_PRUEBA.replace(/\D/g, '') || config.whatsapp

  const visibles = useMemo(() => filtrarYOrdenar(productos, filtros), [productos, filtros])
  const marcas = useMemo(() => marcasDe(productos), [productos])
  const { lineas, noDisponibles } = useMemo(
    () => resolverCarrito(carrito.items, productos),
    [carrito.items, productos],
  )
  const totales = calcularTotales(lineas, config.costoEnvio)
  const unidades = lineas.reduce((suma, l) => suma + l.cantidad, 0)

  useEffect(() => {
    if (datos) document.title = `${config.nombreTienda} · Catálogo`
  }, [datos, config.nombreTienda])

  useEffect(() => {
    if (!aviso) return
    const reloj = setTimeout(() => setAviso(''), 3500)
    return () => clearTimeout(reloj)
  }, [aviso])

  const enCarrito = ruta === 'carrito'
  const abierto = ruta.startsWith('p/')
    ? productos.find((p) => p.id === ruta.slice(2))
    : undefined

  const agregar = (item: ItemCarrito) => {
    carrito.agregar(item)
    cerrar()
    setAviso('Listo, lo sumamos a tu pedido')
  }

  const datosDeCompra = [
    config.textoEnvio &&
      `${config.textoEnvio}${config.costoEnvio > 0 ? ` · ${formatearPrecio(config.costoEnvio)}` : ''}`,
    config.textoPago && `Pago: ${config.textoPago}`,
    config.textoDemora,
    config.horarioRespuesta,
  ].filter(Boolean) as string[]

  return (
    <div className="flex min-h-dvh flex-col">
      {config.aviso && (
        <p role="status" className="bg-tinta px-4 py-2.5 text-center text-sm text-fondo">
          {config.aviso}
        </p>
      )}

      {estetica.evento === 'navidad' && (
        <>
          <Nieve />
          <p className="bg-bronce px-4 py-2.5 text-center text-sm font-medium text-fondo">
            <span aria-hidden>✦ </span>
            {config.textoEvento || 'Especial de Navidad · Ideas para regalar'}
            <span aria-hidden> ✦</span>
          </p>
        </>
      )}

      <header className="sticky top-0 z-10 border-b border-borde bg-fondo/95 backdrop-blur">
        {config.demo && (
          <BarraDemo
            estetica={estetica}
            hayCambios={hayCambios}
            alCambiar={cambiar}
            alRestablecer={restablecer}
          />
        )}
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-2.5">
          <a href="#" className="font-titulo text-[1.7rem] font-semibold leading-none tracking-tight">
            {datos ? config.nombreTienda : ' '}
          </a>
          <button
            type="button"
            onClick={() => abrir('carrito')}
            aria-label={
              unidades === 0
                ? 'Ver tu pedido (vacío)'
                : `Ver tu pedido: ${unidades} ${unidades === 1 ? 'producto' : 'productos'}`
            }
            className="relative flex h-12 items-center gap-2 rounded-full border border-borde bg-papel px-4 text-[15px] font-medium hover:border-humo"
          >
            <IconoBolsa />
            <span>Tu pedido</span>
            {unidades > 0 && (
              <span className="flex h-6 min-w-6 items-center justify-center rounded-full bg-bronce px-1.5 text-xs font-semibold text-fondo tabular-nums">
                {unidades}
              </span>
            )}
          </button>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-16 pt-6">
        <div className="mb-6 max-w-2xl">
          <h1 className="font-titulo text-[2.1rem] font-semibold leading-[1.05] sm:text-5xl">
            Catálogo
          </h1>
          <p className="mt-2 text-[15px] leading-relaxed text-humo">
            Elegí tus perfumes, en frasco o en decant, y mandá el pedido por WhatsApp.
          </p>
          {datosDeCompra.length > 0 && (
            <ul className="mt-4 space-y-1.5 border-l-2 border-bronce/40 pl-3.5 text-sm leading-snug text-tinta">
              {datosDeCompra.map((texto) => (
                <li key={texto}>{texto}</li>
              ))}
            </ul>
          )}
        </div>

        {cargando ? (
          <Esqueleto />
        ) : productos.length === 0 ? (
          <div className="rounded-xl border border-borde bg-papel px-5 py-12 text-center">
            <p className="font-titulo text-2xl font-semibold">No pudimos cargar el catálogo</p>
            <p className="mt-2 text-sm text-humo">Probá recargar la página en un momento.</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-5 min-h-12 rounded-full border border-tinta px-6 text-[15px] font-semibold hover:bg-arena"
            >
              Recargar
            </button>
          </div>
        ) : (
          <>
            <PanelFiltros filtros={filtros} marcas={marcas} alCambiar={setFiltros} />
            <p className="mb-3 mt-5 text-sm text-humo" role="status" aria-live="polite">
              {visibles.length === productos.length
                ? `${productos.length} perfumes`
                : `${visibles.length} de ${productos.length} perfumes`}
            </p>
            {visibles.length === 0 ? (
              <div className="rounded-xl border border-borde bg-papel px-5 py-12 text-center">
                <p className="font-titulo text-2xl font-semibold">No encontramos nada con eso</p>
                <p className="mt-2 text-sm text-humo">Probá con otra palabra o quitá algún filtro.</p>
                <button
                  type="button"
                  onClick={() => setFiltros(FILTROS_INICIALES)}
                  className="mt-5 min-h-12 rounded-full border border-tinta px-6 text-[15px] font-semibold hover:bg-arena"
                >
                  Ver todo el catálogo
                </button>
              </div>
            ) : (
              <Listado
                productos={visibles}
                vista={estetica.vista}
                alAbrir={(x) => abrir(`p/${x.id}`)}
              />
            )}
          </>
        )}
      </main>

      <footer className="border-t border-borde px-4 py-6 text-center text-xs text-humo">
        <p>{datos ? config.nombreTienda : ''}</p>
        {config.demo && (
          <p className="mt-2">
            <span className="rounded-full border border-borde px-2.5 py-1 uppercase tracking-widest">
              Demo
            </span>
          </p>
        )}
        {WHATSAPP_PRUEBA && (
          <p className="mt-2">Modo prueba: los pedidos van a un WhatsApp de prueba.</p>
        )}
      </footer>

      {aviso && !abierto && !enCarrito && (
        <div
          role="status"
          className="fixed inset-x-4 bottom-4 z-20 mx-auto flex max-w-md items-center justify-between gap-3 rounded-full bg-tinta py-2 pl-5 pr-2 text-sm text-fondo shadow-lg"
        >
          <span>{aviso}</span>
          <button
            type="button"
            onClick={() => {
              setAviso('')
              abrir('carrito')
            }}
            className="min-h-10 shrink-0 rounded-full bg-fondo px-4 font-semibold text-tinta"
          >
            Ver pedido
          </button>
        </div>
      )}

      {abierto && (
        <Detalle
          key={abierto.id}
          producto={abierto}
          whatsapp={whatsapp}
          alCerrar={cerrar}
          alAgregar={agregar}
        />
      )}
      {enCarrito && (
        <Carrito
          lineas={lineas}
          noDisponibles={noDisponibles}
          totales={totales}
          config={config}
          whatsapp={whatsapp}
          cliente={carrito.cliente}
          alCambiarCliente={carrito.setCliente}
          alCambiarCantidad={carrito.cambiar}
          alQuitar={carrito.quitar}
          alCerrar={cerrar}
        />
      )}
    </div>
  )
}
