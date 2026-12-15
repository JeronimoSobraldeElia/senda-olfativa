import { CANTIDAD_MAXIMA } from '../lib/carrito'
import { IconoMas, IconoMenos } from './Iconos'

interface Props {
  valor: number
  alCambiar: (n: number) => void
  /** Para lectores de pantalla: de qué es la cantidad. */
  etiqueta: string
}

/** Selector de cantidad con botones grandes, cómodos para el pulgar. */
export function Cantidad({ valor, alCambiar, etiqueta }: Props) {
  const boton =
    'flex h-11 w-11 items-center justify-center text-tinta hover:bg-arena disabled:text-humo/40 disabled:hover:bg-transparent'
  return (
    <div
      role="group"
      aria-label={`Cantidad de ${etiqueta}`}
      className="inline-flex items-center overflow-hidden rounded-full border border-borde bg-papel"
    >
      <button
        type="button"
        className={boton}
        onClick={() => alCambiar(valor - 1)}
        disabled={valor <= 1}
        aria-label="Restar uno"
      >
        <IconoMenos width={18} height={18} />
      </button>
      <span className="min-w-8 text-center text-base font-medium tabular-nums" aria-live="polite">
        {valor}
      </span>
      <button
        type="button"
        className={boton}
        onClick={() => alCambiar(valor + 1)}
        disabled={valor >= CANTIDAD_MAXIMA}
        aria-label="Sumar uno"
      >
        <IconoMas width={18} height={18} />
      </button>
    </div>
  )
}
