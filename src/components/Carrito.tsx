import type { ItemCarrito, LineaPedido, Totales } from '../lib/carrito'
import type { ConfigTienda } from '../lib/configTienda'
import type { Cliente } from '../hooks/useCarrito'
import { formatearPrecio } from '../lib/precios'
import type { Formato } from '../lib/productos'
import { armarMensaje, urlWhatsApp } from '../lib/whatsapp'
import { Cantidad } from './Cantidad'
import { Hoja } from './Hoja'
import { IconoWhatsApp } from './Iconos'

interface Props {
  lineas: LineaPedido[]
  noDisponibles: ItemCarrito[]
  totales: Totales
  config: ConfigTienda
  whatsapp: string
  cliente: Cliente
  alCambiarCliente: (c: Cliente) => void
  alCambiarCantidad: (id: string, formato: Formato, cantidad: number) => void
  alQuitar: (id: string, formato: Formato) => void
  alCerrar: () => void
}

const campo =
  'mt-1 block h-12 w-full rounded-lg border border-borde bg-papel px-3 text-base placeholder:text-humo/60'

export function Carrito({
  lineas,
  noDisponibles,
  totales,
  config,
  whatsapp,
  cliente,
  alCambiarCliente,
  alCambiarCantidad,
  alQuitar,
  alCerrar,
}: Props) {
  const vacio = lineas.length === 0
  const mensaje = armarMensaje({
    lineas,
    totales,
    etiquetaEnvio: config.etiquetaEnvio,
    nombre: cliente.nombre,
    localidad: cliente.localidad,
  })
  const puedeEnviar = !vacio && whatsapp !== ''

  const pie = vacio ? undefined : (
    <>
      <dl className="space-y-1 text-[15px]">
        <div className="flex justify-between">
          <dt className="text-humo">Subtotal</dt>
          <dd className="tabular-nums">{formatearPrecio(totales.subtotal)}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-humo">{config.etiquetaEnvio}</dt>
          <dd className="tabular-nums">
            {totales.envio > 0 ? formatearPrecio(totales.envio) : 'A coordinar'}
          </dd>
        </div>
        <div className="flex justify-between pt-1 text-lg font-semibold">
          <dt>Total</dt>
          <dd className="tabular-nums">{formatearPrecio(totales.total)}</dd>
        </div>
      </dl>
      {puedeEnviar ? (
        <a
          href={urlWhatsApp(whatsapp, mensaje)}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 flex min-h-13 items-center justify-center gap-2 rounded-full bg-verde px-4 text-base font-semibold text-white hover:bg-verde-oscuro"
        >
          <IconoWhatsApp />
          Enviar pedido por WhatsApp
        </a>
      ) : (
        <p className="mt-3 rounded-lg bg-arena px-3 py-3 text-center text-sm text-humo">
          Todavía no hay un WhatsApp cargado para recibir pedidos.
        </p>
      )}
    </>
  )

  return (
    <Hoja titulo="Tu pedido" alCerrar={alCerrar} pie={pie}>
      {vacio && noDisponibles.length === 0 ? (
        <div className="py-10 text-center">
          <p className="font-titulo text-2xl font-semibold">Tu pedido está vacío</p>
          <p className="mt-2 text-sm text-humo">
            Elegí un perfume del catálogo y sumalo en el formato que quieras.
          </p>
          <button
            type="button"
            onClick={alCerrar}
            className="mt-6 min-h-12 rounded-full border border-tinta px-6 text-[15px] font-semibold hover:bg-arena"
          >
            Ver el catálogo
          </button>
        </div>
      ) : (
        <>
          <ul className="divide-y divide-borde">
            {lineas.map((l) => (
              <li key={`${l.id}|${l.formato}`} className="py-4 first:pt-0">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-titulo text-xl font-semibold leading-tight break-words">
                      {l.nombre}
                    </p>
                    <p className="mt-0.5 text-sm text-humo">
                      {l.marca ? `${l.marca} · ` : ''}
                      {l.nombreFormato} · {formatearPrecio(l.precioUnitario)} c/u
                    </p>
                  </div>
                  <p className="shrink-0 text-[15px] font-semibold tabular-nums">
                    {formatearPrecio(l.subtotal)}
                  </p>
                </div>
                <div className="mt-2 flex items-center justify-between">
                  <Cantidad
                    valor={l.cantidad}
                    alCambiar={(n) => alCambiarCantidad(l.id, l.formato, n)}
                    etiqueta={`${l.nombre}, ${l.nombreFormato}`}
                  />
                  <button
                    type="button"
                    onClick={() => alQuitar(l.id, l.formato)}
                    aria-label={`Quitar ${l.nombre}, ${l.nombreFormato}`}
                    className="min-h-11 px-2 text-sm font-medium text-humo underline underline-offset-2 hover:text-alerta"
                  >
                    Quitar
                  </button>
                </div>
              </li>
            ))}
          </ul>

          {noDisponibles.length > 0 && (
            <div className="mt-2 rounded-lg bg-arena px-4 py-3 text-sm">
              <p className="font-medium">
                {noDisponibles.length === 1
                  ? 'Un producto de tu pedido ya no está disponible y no se incluye:'
                  : 'Algunos productos de tu pedido ya no están disponibles y no se incluyen:'}
              </p>
              <ul className="mt-1">
                {noDisponibles.map((i) => (
                  <li key={`${i.id}|${i.formato}`} className="flex items-center justify-between">
                    <span className="text-humo">{i.id.replace(/-/g, ' ')}</span>
                    <button
                      type="button"
                      onClick={() => alQuitar(i.id, i.formato)}
                      className="min-h-11 px-2 font-medium underline underline-offset-2"
                    >
                      Quitar
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {!vacio && (
            <>
              <div className="mt-5 space-y-3">
                <p className="text-sm font-semibold">
                  Tus datos <span className="font-normal text-humo">(opcional)</span>
                </p>
                <label className="block text-sm text-humo">
                  Nombre
                  <input
                    type="text"
                    autoComplete="name"
                    maxLength={80}
                    value={cliente.nombre}
                    onChange={(e) => alCambiarCliente({ ...cliente, nombre: e.target.value })}
                    className={campo}
                  />
                </label>
                <label className="block text-sm text-humo">
                  Localidad
                  <input
                    type="text"
                    autoComplete="address-level2"
                    maxLength={120}
                    value={cliente.localidad}
                    onChange={(e) => alCambiarCliente({ ...cliente, localidad: e.target.value })}
                    className={campo}
                  />
                </label>
              </div>

              {(config.textoPago || config.textoDemora || config.textoEnvio) && (
                <dl className="mt-5 space-y-2 rounded-xl border border-borde bg-papel px-4 py-3 text-sm">
                  {config.textoPago && (
                    <div>
                      <dt className="font-semibold">Forma de pago</dt>
                      <dd className="text-humo">{config.textoPago}</dd>
                    </div>
                  )}
                  {(config.textoEnvio || config.textoDemora) && (
                    <div>
                      <dt className="font-semibold">Envío</dt>
                      <dd className="text-humo">
                        {[config.textoEnvio, config.textoDemora].filter(Boolean).join('. ')}
                      </dd>
                    </div>
                  )}
                </dl>
              )}
              <p className="mt-4 text-center text-xs leading-relaxed text-humo">
                Al tocar el botón se abre WhatsApp con el pedido ya escrito. Lo revisás y lo
                mandás vos.
                {config.horarioRespuesta ? ` ${config.horarioRespuesta}.` : ''}
              </p>
            </>
          )}
        </>
      )}
    </Hoja>
  )
}
